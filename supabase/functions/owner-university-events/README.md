# Owner University events (backend only)

Matches `src/pages/OwnerEvents.tsx` without changing the page. A normal signed-in member calls `supabase.functions.invoke('owner-university-events', { body })`.

Request: `{ location, radiusMiles }` or `{ latitude, longitude, radiusMiles }`. Coordinates are paired and mutually exclusive with location. Radius is exactly one of 10, 25, 50, 100, 250. Location is 2–120 characters; body maximum 2,048 characters. Anonymous and suspended accounts are denied.

Response: `{ events: [{ name, date, venue, distanceMiles, sourceUrl, vendorStatus, feeUsd }], asOf }`. Dates are ISO calendar dates. Events must be strictly after the current UTC day and within 90 days. Same-day events are excluded because their start time cannot be verified from a calendar date alone. Distance is great-circle straight-line miles calculated from the origin and a server-geocoded, non-approximate venue; filtering happens before rounding. No route-distance claim.

## Verification and privacy

- Two live Firecrawl searches, five results each, at most eight unique pages; each page contributes at most 6,000 characters. Missing markdown can trigger at most eight scrape requests. No crawl, background schedule or unlimited loop.
- One AI extraction request using workspace-approved GPT-6.1 Sol, at most 4,000 output tokens and eight candidates. The AI cannot supply distance or venue coordinates.
- Primary organizer HTTPS source required; supplied-source allowlist, exact quoted organizer/date/venue/food-vendor evidence, explicit year and valid calendar date checks. Tourism/aggregator/social sources are excluded. Unknown acceptance is an inquiry, never confirmed availability. A known expired application deadline removes confirmed-accepting status. Explicitly closed food-vendor opportunities are excluded.
- Fee is null without explicit matching food-vendor USD fee evidence. No invented dates, inferred recurrence or inferred fees. Optional `attendance`, `vendorCount`, `reportedVendorSalesUsd`, `earningsSourceUrl` and `checkedAt` preserve the original event schema. All unknown metrics are null. Counts require exact, dated, named-event organizer evidence; gross sales require exact USD figures from that organizer or an attributable named vendor report among the fetched HTTPS sources. Historical reports are not forecasts, profit or promised earnings. Attendance never estimates income or changes event ranking. `checkedAt` is the server verification timestamp.
- User location is not persisted or logged by this function. Google receives the location to resolve it; research receives only resolved city/state/country. AI receives public organizer documents, not the origin coordinates. Public-source venue addresses are used for server geocoding. External providers have their own retention policies.

## Spending protection — activated by owner approval

`budget.sql` defines the applied isolated service-only request ledger and atomic service-only claim function. It records only member ID and request timestamp, not location or research results; records older than 30 days are removed during a successful claim. Approved limits are one request per minute, one initial search plus two refreshes (three attempts) per UTC day per member, 100 requests per UTC day overall. All research attempts (including zero results and failures) consume a claim. Global claims are serialized by an advisory transaction lock. Failure to claim blocks research; no fail-open fallback.

The platform has no standard backend rate limiter. **The owner approved these custom limits on 2026-11-29 at 23:47 UTC; the prepared budget is applied.** No fail-open fallback exists. Authenticated city and coordinate searches reach the live research provider; immediate repeats return 429. Browser access to the ledger is explicitly revoked. The first live research checks returned provider HTTP 403 (reported to the app as 502), not empty events; successful live organizer results remain blocked on the existing Firecrawl connection's provider denial. No credential or transport mode was changed; its linked connection is confirmed direct API mode.

## Error contract

- 401 `unauthorized`: missing/invalid member authentication, anonymous/suspended account.
- 400 `invalid_json`, `invalid_input`, `invalid_radius`, `invalid_coordinates`, `invalid_location`: invalid input; no provider spending.
- 413 `input_too_large`: body too large.
- 405 `method_not_allowed`: only POST, plus OPTIONS preflight.
- 422 `location_not_found`: origin could not be resolved confidently.
- 429 `search_limit`: proposed custom quota reached, or provider limit (`research_provider_error` / `ai_provider_error`); retry header 60 seconds, daily ceiling still applies.
- 402 provider billing/usage exhaustion, distinguished from a successful empty result.
- Provider credit, authorization and throttling classifications use allowlisted safe errors, not raw request bodies or secrets. Unclassified denials retain `providerStatus` (live: 403) and return `research_provider_error`, never guessed billing/authorization explanations.
- 502 provider, source verification, incomplete extraction or invalid provider output errors. Provider HTTP status is included when available; raw upstream bodies are not exposed because they can contain request data or credentials.
- 503 `budget_unavailable`, `research_not_configured`, `service_unavailable`: unavailable protection/configuration/service. Never treated as empty stock.

## Evidence (2026-11-29)

Deployment returned source SHA-256 `a7b4f5a23e2f3cdc7562ed5edd49c93c3354af64b95d4d8bb8024cfcd3605c81` for the function and its configuration. Initial startup failure was traced to an older SDK version without the CORS export; pinned server dependency and explicit AI import map corrected it. Live invalid-token POST returned 401. A real signed-in session invoking the function through the app client returned 400 for radius 11 and the expected fail-closed 503 for valid Tucson city and coordinate searches. Live research success remains unverified until the approved custom budget is installed.

38 focused fixture/database tests passed with `bunx vitest run --config vitest.owner-events.config.ts --maxWorkers=2`. Fixtures exercise positive organizer-backed results, no matches, provider failures, exact radius options, dated evidence, fee proof, deduplication, private ledger permissions and minute/member/global ceilings. Fixtures are not claims about live events. Server types and local startup were checked separately. No frontend edits, publication, customer emails, calls or account changes.

Current continuation: 77 tests pass across community, events, budgets and financial-evidence validation. Live community access checks pass with zero production discussion content; city and coordinate event searches return controlled 502 with `providerStatus:403`, and the immediate repeat returns 429. The deployment succeeds, but successful live event results remain blocked by that external Firecrawl denial. Both signed-out endpoints return 401. No sample content, customer communications, frontend edits or publishing occurred.
## Local discovery cards (2026-11-30)

The hub searches 250 straight-line miles from a consented device location or entered city/ZIP, with park, market, concert and festival searches. Venue geocoding adds optional city/state fields. The atomic ledger returns searchesRemaining on successful claims, including provider failures; the fourth daily attempt returns daily_limit. Existing one/minute and 100/global limits remain. Cards show confirmed vendor setup fees and historical sales evidence only, with unknown earning potential explicitly unverified. No high/low income ranking is inferred from crowds. Public images are not reused without verified rights; photo discovery and successful live opportunity results remain blocked by the existing Firecrawl 403. No sample production events were created.
