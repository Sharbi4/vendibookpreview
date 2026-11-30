import { LIMITS, SearchError, dedupEvents, distanceMiles, validateInput, vettedCandidate, type Candidate, type Event, type Point, type Source } from './validation.ts';
import { verifiedEventMetrics } from './metrics.ts';
export type Dependencies = {
  authenticate: (req: Request) => Promise<string | null>;
  claimBudget: (userId: string) => Promise<void | { remaining: number }>;
  resolveOrigin: (input: ReturnType<typeof validateInput>) => Promise<{ point: Point; city: string }>;
  research: (city: string, radius: number, now: Date) => Promise<Source[]>;
  extract: (sources: Source[], now: Date) => Promise<Candidate[]>;
  venuePoint: (venue: string) => Promise<Point | null>;
  now?: () => Date;
};
export function createHandler(deps: Dependencies, cors: Record<string, string>) {
  const json = (body: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(body), { status, headers: { ...cors, ...extra, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return json({ error: 'Use POST.', code: 'method_not_allowed' }, 405);
    let searchesRemaining: number | undefined;
    try {
      const uid = await deps.authenticate(req);
      if (!uid) throw new SearchError(401, 'unauthorized', 'Sign in to find vendor opportunities.');
      const raw = await req.text();
      if (raw.length > 2048) throw new SearchError(413, 'input_too_large', 'Search request is too large.');
      let body: unknown;
      try { body = JSON.parse(raw); } catch { throw new SearchError(400, 'invalid_json', 'Provide valid JSON.'); }
      const input = validateInput(body);
      // Only the verified user ID reaches durable counters; never city, ZIP, coordinates or results.
      const budget = await deps.claimBudget(uid);
      searchesRemaining = budget?.remaining;
      const quota = budget ? { searchesRemaining: budget.remaining } : {};
      const now = deps.now?.() ?? new Date();
      const origin = await deps.resolveOrigin(input);
      const sources = await deps.research(origin.city, input.radiusMiles, now);
      if (!sources.length) return json({ events: [], asOf: now.toISOString(), ...quota });
      const candidates = await deps.extract(sources, now);
      if (!Array.isArray(candidates)) throw new SearchError(502, 'invalid_provider_response', 'The research provider returned an invalid response.');
      const events: Event[] = [];
      const venues = new Map<string, Point | null>();
      for (const candidate of candidates.slice(0, LIMITS.candidates)) {
        const c = vettedCandidate(candidate, sources, now);
        if (!c) continue;
        const point = venues.has(c.venue) ? venues.get(c.venue) : await deps.venuePoint(c.venue);
        venues.set(c.venue, point ?? null);
        if (!point) continue;
        const distance = distanceMiles(origin.point, point);
        // Filter the unrounded distance first; rounding can never include an out-of-radius venue.
        if (distance > input.radiusMiles) continue;
        events.push({ name: c.name.trim(), date: c.date, venue: c.venue, city: point.city ?? null, state: point.state ?? null, distanceMiles: Math.floor(distance * 100) / 100, sourceUrl: c.sourceUrl, vendorStatus: c.accepting ? 'Confirmed accepting food vendor applications; organizer approval required' : 'Inquire with organizer about food vendor availability', feeUsd: c.feeUsd, ...verifiedEventMetrics(c, sources, now) });
      }
      return json({ events: dedupEvents(events), asOf: now.toISOString(), ...quota });
    } catch (e) {
      const err = e instanceof SearchError ? e : new SearchError(503, 'service_unavailable', 'Event search is temporarily unavailable.');
      // Do not log input, provider excerpts, exact origin or user identifiers.
      console.error('owner-university-events', err.code, err.status);
      return json({ error: err.message, code: err.code, ...(searchesRemaining !== undefined ? { searchesRemaining } : {}), ...(err.providerStatus ? { providerStatus: err.providerStatus } : {}) }, err.status, err.status === 429 ? { 'Retry-After': '60' } : {});
    }
  };
}