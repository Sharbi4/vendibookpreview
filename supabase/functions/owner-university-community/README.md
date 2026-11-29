# Food Truck Union community backend

Authenticated members call `owner-university-community` with normal `supabase.functions.invoke`:

```json
{"action":"feed","sort":"recent"}
```

Actions: `feed`, `join`, `post`, `comment`. Sort: `recent` (default) or `trending`. Posts supply `body`; comments supply `body` and a UUID `postId`. Successful actions return the existing `{joined,posts:[{id,body,authorLabel,createdAt,comments:[{id,body,authorLabel,createdAt}]}]}` contract, plus additive `canContribute` for the Git-managed frontend. Names are first name + last initial (or `Member`), not email, phone or public profile IDs.

## Access, ownership and moderation

- JWT signature verification uses hosted Auth `getClaims`. SQL independently checks the authenticated identity, anonymous/banned Auth state, existing profile, suspension and account closure for **every** action, so an older token cannot bypass current account restrictions.
- Active members can read and explicitly join. Writing requires that membership and the existing server-maintained `profiles.identity_verified` status. This adds no verification fees, grants or payment changes.
- Authenticated browsers have SELECT-only access under RLS; no direct membership, post or comment mutation. The only member write path is the scoped authenticated RPC. Arbitrary-user feed assembly and usage counters are inaccessible to browsers.
- Approved content is visible to active signed-in members. Held originals are visible through RLS only to their author and active administrators; the endpoint feed never includes them. Content authored by closed/suspended members is omitted. No emails, notifications or member-to-member relays are generated.
- Server-side deterministic moderation holds links, emails/obfuscated emails, phone/card-like sequences, off-platform payment/contact solicitations, recognized threats/sexual-abuse terms and HTML. Constraints also prevent an unsafe original being marked approved manually. Review/edit must remove the unsafe content before approval. These conservative rules are not a claim that all nuanced abuse is machine-detectable; there is no unbounded AI moderation spending or fabricated discussion activity.
- No production sample posts/comments are created. Tests use isolated PostgreSQL fixtures.

## Bounds and ranking

- Up to **30 posts** and **10 newest approved comments per post** (comments returned chronologically). No unbounded pagination.
- Post body: **1–2,000 characters**; comment: **1–1,000**; request: **12,000 characters**. Unknown fields, malformed IDs and body/action mismatches are rejected.
- Per member: **30 requests per UTC minute**, at most **3 write/join actions per minute** and **20 per UTC day**. Joining is idempotent but still consumes a write attempt. Counters are serialized atomically and contain no message content/location.
- Recent: creation date descending. Trending: distinct active participating members in approved post/comment activity over the last **7 days**, counting each member only once per discussion. Repeated comments and held/old/suspended participation do not inflate the score; ties use post creation date. Attendance and financial reports do not affect community ranking.

## Errors

401 unauthenticated; 403 inactive account, missing membership or `identity_required`; 400 invalid content/action/post; 413 oversized request; 429 atomic limits; 503 unavailable/invalid database response. Errors are never returned as an empty successful feed. OPTIONS is 204; other methods are 405. Responses are no-store.

## Deployment and verification (2026-11-29)

Tables/RLS, feed assembly, authenticated actions, content constraints and current Auth lifecycle checks are applied in migrations 0052–0057. Live signed-out calls return 401, signed-in recent/trending feeds return 200 with real empty arrays, forged ownership returns 400, and unjoined writes return 403. Database readback confirms no anonymous reads, direct member writes or arbitrary-user feed RPC access, and **zero production posts/comments**. Complete join/post/comment/feed and privacy/limits/ranking flows are tested against isolated fixtures, not production content. No frontend files were edited or published.