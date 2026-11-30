// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { createHandler, type Dependencies } from '../../supabase/functions/owner-university-events/handler';
import { LIMITS, RADII, SearchError, distanceMiles, evidenceHasDate, publicHttps, validateInput, vettedCandidate, type Candidate, type Source } from '../../supabase/functions/owner-university-events/validation';

const now = new Date('2026-11-29T23:00:00.000Z');
const source: Source = { url: 'https://organizer.example.org/winter-market', text: 'We organize Winter Food Market. December 5, 2026. Friendly Park, 123 Main Street, Tucson AZ. Food trucks participate in Winter Food Market. We are accepting food truck applications. Food truck vendor fee $50. Application deadline December 1, 2026.' };
const candidate: Candidate = { name: 'Winter Food Market', date: '2026-12-05', venue: 'Friendly Park, 123 Main Street, Tucson AZ', sourceUrl: source.url, primaryOrganizer: true, organizerEvidence: 'We organize Winter Food Market.', dateEvidence: 'December 5, 2026', venueEvidence: 'Friendly Park, 123 Main Street, Tucson AZ', foodVendorEvidence: 'Food trucks participate in Winter Food Market.', accepting: true, vendorEvidence: 'We are accepting food truck applications.', deadline: '2026-12-01', deadlineEvidence: 'Application deadline December 1, 2026.', closed: false, closedEvidence: '', feeUsd: 50, feeEvidence: 'Food truck vendor fee $50.' };
const deps = (): Dependencies => ({ authenticate: vi.fn(async () => 'member-fixture'), claimBudget: vi.fn(async () => {}), resolveOrigin: vi.fn(async () => ({ point: { latitude: 32.22, longitude: -110.97 }, city: 'Tucson, AZ, US' })), research: vi.fn(async () => [source]), extract: vi.fn(async () => [candidate]), venuePoint: vi.fn(async () => ({ latitude: 32.23, longitude: -110.98 })), now: () => now });
const request = (body: unknown) => new Request('https://example.org', { method: 'POST', body: JSON.stringify(body) });

describe('owner events input and evidence', () => {
  it.each([10, 25, 50, 100, 250])('allows exactly the requested %d-mile option', radiusMiles => {
    expect(validateInput({ location: 'Tucson AZ', radiusMiles }).radiusMiles).toBe(radiusMiles);
  });
  it.each([0, 11, 500, '50', null])('rejects unsupported radius %s', radiusMiles => {
    expect(() => validateInput({ location: '85701', radiusMiles })).toThrow();
  });
  it('accepts city/ZIP or paired coordinates without preserving extra fields', () => {
    expect(validateInput({ location: ' 85701 ', radiusMiles: 25 })).toEqual({ location: '85701', radiusMiles: 25 });
    expect(validateInput({ latitude: 0, longitude: 0, radiusMiles: 10 })).toEqual({ point: { latitude: 0, longitude: 0 }, radiusMiles: 10 });
  });
  it.each([{ latitude: 32 }, { latitude: 91, longitude: 0 }, { latitude: 0, longitude: 181 }, { latitude: NaN, longitude: 0 }, { latitude: 0, longitude: 0, location: 'Tucson' }, { location: '' }, { location: 'Tucson', userId: 'other' }])('rejects incomplete, invalid or mixed input', input => {
    expect(() => validateInput({ ...input, radiusMiles: 50 })).toThrow();
  });
  it('calculates real straight-line miles, not model-supplied distances', () => {
    expect(distanceMiles({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 })).toBeCloseTo(69.0934, 3);
  });
  it('requires explicit year and a valid dated occurrence', () => {
    expect(evidenceHasDate('December 5, 2026', '2026-12-05')).toBe(true);
    expect(evidenceHasDate('December 5', '2026-12-05')).toBe(false);
    expect(evidenceHasDate('December 6, 2026', '2026-12-05')).toBe(false);
    expect(evidenceHasDate('February 30, 2027', '2027-02-30')).toBe(false);
  });
  it('only accepts primary organizer HTTPS sources with verbatim evidence', () => {
    expect(vettedCandidate(candidate, [source], now)).toMatchObject({ accepting: true, feeUsd: 50 });
    expect(vettedCandidate({ ...candidate, primaryOrganizer: false }, [source], now)).toBeNull();
    expect(vettedCandidate({ ...candidate, dateEvidence: 'December 5, 2027' }, [source], now)).toBeNull();
    expect(vettedCandidate({ ...candidate, sourceUrl: 'https://other.example.org' }, [source], now)).toBeNull();
  });
  it('rejects past, same-day and beyond-90-day events', () => {
    for (const date of ['2026-11-28', '2026-11-29', '2027-06-01']) {
      const dateEvidence = date;
      expect(vettedCandidate({ ...candidate, date, dateEvidence }, [{ ...source, text: source.text + ' ' + dateEvidence }], now)).toBeNull();
    }
  });
  it('uses inquire when acceptance is not proved or deadline has passed', () => {
    expect(vettedCandidate({ ...candidate, vendorEvidence: 'Accepting ALL vendors now' }, [source], now)?.accepting).toBe(false);
    const deadlineEvidence = 'Application deadline November 28, 2026';
    expect(vettedCandidate({ ...candidate, deadline: '2026-11-28', deadlineEvidence }, [{ ...source, text: source.text + deadlineEvidence }], now)?.accepting).toBe(false);
  });
  it('never invents a fee or mislabels an admission price', () => {
    expect(vettedCandidate({ ...candidate, feeUsd: 100 }, [source], now)?.feeUsd).toBeNull();
    expect(vettedCandidate({ ...candidate, feeEvidence: 'Admission fee $50' }, [{ ...source, text: source.text + ' Admission fee $50' }], now)?.feeUsd).toBeNull();
  });
  it.each(['http://organizer.example.org', 'https://127.0.0.1', 'https://169.254.169.254', 'https://user:pass@example.org', 'https://a.local', 'https://example.org:8443'])('rejects unsafe source %s', url => expect(publicHttps(url)).toBeNull());
});
describe('owner events endpoint contract', () => {
  it('rejects signed-out callers before budget or providers', async () => {
    const d = deps(); d.authenticate = vi.fn(async () => null);
    const r = await createHandler(d, {})(request({ location: 'Tucson', radiusMiles: 50 }));
    expect(r.status).toBe(401); expect(d.claimBudget).not.toHaveBeenCalled(); expect(d.research).not.toHaveBeenCalled();
  });
  it('returns the exact city-search contract and deduplicates occurrences', async () => {
    const d = deps(); d.extract = vi.fn(async () => [candidate, candidate]);
    const r = await createHandler(d, {})(request({ location: 'Tucson AZ', radiusMiles: 50 }));
    expect(r.status).toBe(200);
    const body = await r.json(); expect(Object.keys(body).sort()).toEqual(['asOf', 'events']); expect(body.events).toHaveLength(1);
    expect(Object.keys(body.events[0]).sort()).toEqual(['attendance', 'checkedAt', 'city', 'date', 'distanceMiles', 'earningsSourceUrl', 'feeUsd', 'name', 'reportedVendorSalesUsd', 'sourceUrl', 'state', 'vendorCount', 'vendorStatus', 'venue']);
    expect(body.events[0]).toMatchObject({ date: '2026-12-05', feeUsd: 50, sourceUrl: source.url });
  });
  it('returns geocoded city/state and remaining refreshes for 250-mile discovery', async () => {
    const d = deps(); d.claimBudget = async () => ({remaining: 2});
    d.venuePoint = async () => ({latitude:32.23,longitude:-110.98,city:'Tucson',state:'AZ'});
    const body = await (await createHandler(d, {})(request({latitude:32.22,longitude:-110.97,radiusMiles:250}))).json();
    expect(body.searchesRemaining).toBe(2);
    expect(body.events[0]).toMatchObject({city:'Tucson',state:'AZ'});
    expect(d.research).toHaveBeenCalledWith('Tucson, AZ, US',250,now);
  });
  it('keeps coordinates transient and sends only resolved city to research', async () => {
    const d = deps(); await createHandler(d, {})(request({ latitude: 32.2234567, longitude: -110.971234, radiusMiles: 25 }));
    expect(d.claimBudget).toHaveBeenCalledWith('member-fixture');
    expect(d.research).toHaveBeenCalledWith('Tucson, AZ, US', 25, now);
  });
  it('excludes outside-radius venues using unrounded server distance', async () => {
    const d = deps(); d.venuePoint = vi.fn(async () => ({ latitude: 0, longitude: 0 }));
    const body = await (await createHandler(d, {})(request({ location: 'Tucson', radiusMiles: 250 }))).json();
    expect(body.events).toEqual([]);
  });
  it('distinguishes a successful empty result from upstream failure', async () => {
    const d = deps(); d.research = vi.fn(async () => []);
    expect((await (await createHandler(d, {})(request({ location: 'Tucson', radiusMiles: 50 }))).json()).events).toEqual([]);
    d.research = vi.fn(async () => { throw new SearchError(502, 'research_provider_error', 'Provider failed', 503); });
    const r = await createHandler(d, {})(request({ location: 'Tucson', radiusMiles: 50 }));
    expect(r.status).toBe(502); expect(await r.json()).toMatchObject({ code: 'research_provider_error', providerStatus: 503 });
  });
  it('fails closed when the spending ledger is unavailable', async () => {
    const d = deps(); d.claimBudget = vi.fn(async () => { throw new SearchError(503, 'budget_unavailable', 'Unavailable'); });
    expect((await createHandler(d, {})(request({ location: 'Tucson', radiusMiles: 50 }))).status).toBe(503);
    expect(d.research).not.toHaveBeenCalled();
  });
  it('reports consumed quota even when upstream discovery fails', async () => {
    const d = deps(); d.claimBudget = async () => ({ remaining: 1 });
    d.research = async () => { throw new SearchError(502, 'research_provider_error', 'Unavailable', 403); };
    const response = await createHandler(d, {})(request({ location: 'Tucson AZ', radiusMiles: 250 }));
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ searchesRemaining: 1, providerStatus: 403 });
  });
  it('enforces bounded research and output values', () => {
    expect(RADII).toEqual([10, 25, 50, 100, 250]);
    expect(LIMITS).toMatchObject({ memberMinute: 1, memberDay: 3, globalDay: 100, searches: 2, pages: 8, candidates: 8, outputTokens: 4000 });
  });
});