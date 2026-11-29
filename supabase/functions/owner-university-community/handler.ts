import { CommunityError, COMMUNITY_LIMITS, validateCommunityInput, type CommunityInput } from './validation.ts';
export interface CommunityDependencies {
  authenticate: (req: Request) => Promise<boolean>;
  act: (req: Request, input: CommunityInput) => Promise<unknown>;
}
export function createCommunityHandler(deps: CommunityDependencies, cors: Record<string, string>) {
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': '60' } : {}) } });
  return async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method !== 'POST') return json({ error: 'Use POST.', code: 'method_not_allowed' }, 405);
    try {
      if (!await deps.authenticate(req)) throw new CommunityError(401, 'unauthorized', 'Sign in to view the community.');
      const raw = await req.text();
      if (raw.length > COMMUNITY_LIMITS.requestCharacters) throw new CommunityError(413, 'input_too_large', 'Community request is too large.');
      let body: unknown;
      try { body = JSON.parse(raw); } catch { throw new CommunityError(400, 'invalid_json', 'Provide valid JSON.'); }
      const input = validateCommunityInput(body);
      const result = await deps.act(req, input);
      return json(result);
    } catch (error) {
      const e = error instanceof CommunityError ? error : new CommunityError(503, 'community_unavailable', 'Community is temporarily unavailable. Please try again later.');
      return json({ error: e.message, code: e.code }, e.status);
    }
  };
}