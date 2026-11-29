# Owner University events (backend only)

Matches `src/pages/OwnerEvents.tsx` without changing the page. A normal signed-in member calls `supabase.functions.invoke('owner-university-events', { body })`.

Request: `{ location, radiusMiles }` or `{ latitude, longitude, radiusMiles }`. Coordinates are paired and mutually exclusive with location. Radius is exactly one of 10, 25, 50, 100, 250. Location is 2–120 characters; body maximum 2,048 characters. Anonymous and suspended accounts are denied.

Response: `{ events: [{ name, date, venue, distanceMiles, sourceUrl, vendorStatus, feeUsd }], asOf }`. Dates are ISO calendar dates. Events must be strictly after the current UTC day and within 90 days. Same-day events are excluded because their start time cannot be verified from a calendar date alone. Distance is great-circle straight-line miles calculated from the origin and a server-geocoded, non-approximate venue; filtering happens before rounding. No route-distance claim.

## Verification and privacy

- Two live Firecrawl searches, five results each, at most eight unique pages; each page contributes at most 6,000 characters. Missing markdown can trigger at most eight scrape requests. No crawl, background schedule or unlimited loop.
- One AI extraction request using workspace-approved GPT-6.1 Sol, at most 4,000 output tokens and eight candidates. The AI cannot supply distance or venue coordinates.
- Primary organizer HTTPS source required; supplied-source allowlist, exact quoted organizer/date/venue/food-vendor evidence, explicit year and valid calendar date checks. Tourism/aggregator/social sources are excluded. Unknown acceptance is an inquiry, never confirmed availability. A known expired application deadline removes confirmed-accepting status. Explicitly closed food-vendor opportunities are excluded.
- Fee is null without explicit matching food-vendor USD fee evidence. No attendee estimates, earnings, invented dates, inferred recurrence or inferred fees.
- User location is not persisted or logged by this function. Google receives the location to resolve it; research receives only resolved city/state/country. AI receives public organizer documents, not the origin coordinates. Public-source venue addresses are used for server geocoding. External providers have their own retention policies.

## Spending protection — prepared, not activated

`budget.sql` prepares an isolated service-only request ledger and atomic service-only claim function. It records only member ID and request timestamp, not location or research results; records older than 30 days are removed during a successful claim. Proposed limits are one request per minute, six requests per UTC day per member, 100 requests per UTC day overall. All research attempts (including zero results and failures) consume a claim. Global claims are serialized by an advisory transaction lock. Failure to claim blocks research; no fail-open fallback.

The platform has no standard backend rate limiter. **Owner confirmation of these custom limits is pending; `budget.sql` has not been applied.** The deployed endpoint currently returns `503 budget_unavailable` for valid authenticated searches, intentionally before any research spending. Do not bypass this gate. After owner confirmation, apply `budget.sql` byte-for-byte through the database migration tool and rerun authenticated city/coordinate searches and the immediate-repeat `429` check.

## Error contract

- 401 `unauthorized`: missing/invalid member authentication, anonymous/suspended account.
- 400 `invalid_json`, `invalid_input`, `invalid_radius`, `invalid_coordinates`, `invalid_location`: invalid input; no provider spending.
- 413 `input_too_large`: body too large.
- 405 `method_not_allowed`: only POST, plus OPTIONS preflight.
- 422 `location_not_found`: origin could not be resolved confidently.
- 429 `search_limit`: proposed custom quota reached, or provider limit (`research_provider_error` / `ai_provider_error`); retry header 60 seconds, daily ceiling still applies.
- 402 provider billing/usage exhaustion, distinguished from a successful empty result.
- 502 provider, source verification, incomplete extraction or invalid provider output errors. Provider HTTP status is included when available; raw upstream bodies are not exposed because they can contain request data or credentials.
- 503 `budget_unavailable`, `research_not_configured`, `service_unavailable`: unavailable protection/configuration/service. Never treated as empty stock.

## Evidence (2026-11-29)

Deployment returned source SHA-256 `a7b4f5a23e2f3cdc7562ed5edd49c93c3354af64b95d4d8bb8024cfcd3605c81` for the function and its configuration. Initial startup failure was traced to an older SDK version without the CORS export; pinned server dependency and explicit AI import map corrected it. Live invalid-token POST returned 401. A real signed-in session invoking the function through the app client returned 400 for radius 11 and the expected fail-closed 503 for valid Tucson city and coordinate searches. Live research success remains unverified until the approved custom budget is installed.

38 focused fixture/database tests passed with `bunx vitest run --config vitest.owner-events.config.ts --maxWorkers=2`. Fixtures exercise positive organizer-backed results, no matches, provider failures, exact radius options, dated evidence, fee proof, deduplication, private ledger permissions and minute/member/global ceilings. Fixtures are not claims about live events. Server types and local startup were checked separately. No frontend edits, publication, customer emails, calls or account changes.