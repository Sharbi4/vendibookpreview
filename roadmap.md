# Roadmap

- [done] Dec 23 attachment report (owner confirmed): conversation uploads now use the sender-owned folder; only conversation participants can read posted attachments; listing/booking messages refresh private links; booking uploads no longer use public URLs. Five focused tests and sample-only phone/desktop upload, rendering and retry checks pass. Storage rules live; site changes need Publish. No real messages sent.

- [done] Public Q&A moderation: seller/admin hide and restore questions and answers; hidden-answer text stays private. 12 database tests and sample-content phone/desktop browser checks pass; backend live, controls need Publish. No customer content changed.

- [done] Public Questions & answers on sale and rental listings: guests and members ask, owners answer publicly, contact details/links refused, owner and asker notified. 7 database tests plus phone/desktop checks with sample questions; no real question posted. Backend live; page section needs Publish.

- [done] Project monitoring: mobile Filters location suggestions stay inside the modal's interaction boundary; city selection, current-location action and scrolling checked without changing search logic. Preview only.

- [done] Project monitoring: repeat chat-call dialog regression fixed; 18 call tests and isolated desktop/mobile browser checks cover pending/new/answered/error states. No real calls or publication.
- [done] Project monitoring: Google location suggestions — managed lookups succeeded in the owner's preview; the remaining empty display came from search-header button styles shrinking suggestion rows. The shared dropdown now renders above page containers with full place names. Two unit tests and sample-result desktop/742px browser checks passed; no live Google request was made from the sandbox.

- [done] Dec 15 customer-success handoff: apology text+email to Michael, updates to Clarissa/Jessica/Nikola/Miguel/Joseph/Leah, Roxy text, 14 relay follow-ups; duplicates consolidated; 287 internal-notice tickets closed and the support inbox no longer tickets Vendibook's own notices; freight form now collects full addresses and confirms only after saving (preview only, needs Publish).
- [open] Human callbacks: Michael VB-F0013105, Clarissa VB-4A1AE7A8, Aga VB-D115BC7C (her email bounced), plus older Ricardo/Leon/David/Daniel/Michelle — need a person to call.
- [done] Dec 16 continuation: updates delivered to Genese, Kalman and Jean plus one reminder to Genese's host; repeat phone callback requests now create an urgent REPEAT ticket (deployed); four internal test tickets closed. The Nov 1 freight request was Kevin's, already quoted and invoiced in November. Phone agent callback wording reviewed: it already separates requested/scheduled/completed.
- [open] Unreachable by email (addresses bounced/blocked): Luisa U. (stored address ends hormail.com) and Michelle S.; Michelle has a phone number on VB-1E35D6C5. Needs the owner to confirm an address or call.

- [done] Direct buyer–seller video calling inside existing conversations: participant-only Daily rooms, incoming answer/decline, caller cancel, active-call rejoin, recoverable device/connection errors, and no recording. Clean direct messaging, scheduled walkthroughs and payments are unchanged. Focused tests and simulated signed-in desktop/mobile incoming/outgoing checks pass; participant read rules and unauthenticated denial verified. A real two-person camera/microphone session has not been exercised.

- [done] Clarissa C. Fairfield inquiry released once without the callback sentence; Resend 01a25c35-8dd4-7908-841f-e67080a38cae shows opened and repeat release returns already_sent. Editable APPROVE financing, shipment, pickup and explicit-total-offer choices added; $20k down never becomes an acceptance. 13 tests and real signed-in inquiry/mobile fixture checks pass. Email sender deployed; page changes preview-only. Existing email not resent to add buttons.

- [done] Dec 5 editorial: reconciled Nov 30–Dec 4 backlog; verified event/official sources and fresh landscape photo; published one 1,866-word generator-vs-shore-power article with model, metadata, draft and dated log. Public H1, canonical, photo and mobile layout verified; no unrelated work released.

- [done] Austin food-trailer guest follow-up: consolidated the buyer’s two latest questions into one Chase V. seller relay using verified propane details and an explicit electric/generator unknown; sent Chase a separate concierge video-upload request. Resend confirmed both delivered; replies use private participant relay routing, with no seller-inbox sent record or notification.

- [done] Texas food truck sales review: Google clicks 11→3 and impressions 4,756→2,827 across equal 28-day periods; buyer-focused snippet, concise introduction, inspection/budget guidance and source-verified DSHS/local-rule correction added only to Texas truck config. Real inventory/listing navigation and desktop/mobile preview verified; release remains separate and public HTML currently has generic site metadata. No backend, payments or generated feed changes.

- [done] Miguel/Nikola approved rental verified unpaid: live renter Square production form loads with $540 rental + $69.66 renter fee + $37.69 tax + $3,000 deposit = $3,647.35. Capture-only deposit state recording and manual/completion-only Square refund guard fixed and deployed; 51 focused training/rental tests pass. Existing completion-only manual host payout guard verified. No cards entered, charges/refunds/messages or customer booking changes; actual charge/completed rental not exercised.

- [done] Comprehensive training upgrade: all eight workshops gain extended teaching and 5–8-question knowledge assessments; eleven skills modules gain deeper study and four-question assessments. Retry/check/Continue progression, practice gating and saved results verified desktop/tablet/mobile; premium syllabus workspace and bottom-control clearance added. Saved progress preserved, no external certification claims; frontend needs Publish.

- [done] Dynamic local opportunity cards: 250-mile location icon/city search, geocoded city/state, source-backed setup fees and historical earnings evidence; initial search plus two daily refreshes enforced in deployed private ledger. 79 tests and tablet/mobile isolated fixture flows pass. No fabricated earnings or production sample events; frontend not published.
- [open] Live local opportunity results and real organizer photos: Firecrawl still denies research with provider 403 (app 502). No safe photo rights or live result evidence available; image discovery and high/low earnings rankings remain held rather than guessed.

- [done] Food Truck Union premium simplification: compact section tabs, horizontally scrollable training shelves, streamlined marketplace without standalone calculators; frontend only. Tablet/phone/desktop section switching, shelf scrolling and workshop access verified without overflow or runtime errors; preview only.

- [done] Backend-only Food Truck Union community: authenticated explicit join, active/non-anonymous/non-banned account gates, identity-verified writes, private moderation-held content, distinct seven-day trending, bounded reads and atomic rates. Community and event extensions deployed; 77 tests pass (including isolated endpoint → database join/post/comment/feed), live feeds 200, unsigned 401, forged ownership 400, unjoined writes 403; production membership/post/comment counts remain zero. No frontend changes, publication or payment changes.

- [open] Backend-only owner-university-events live results: approved one/minute, initial search plus two refreshes/member/day, 100/global/day limits are applied; optional attendance/vendor counts/attributed gross-sales evidence validation deployed with unknowns null. City and coordinate searches reach Firecrawl but its existing direct-API connection returns provider HTTP 403 (app 502); repeat quota 429 verified. Blocker: external research provider denial, not the budget or an empty result. Live organizer-result success remains unverified. No frontend changes or publication.
- [done] Verified account closure: confirmation overlay captures reason/comments and typed account email; hosted one-use code via email or consent-guarded verified phone, automatic closure after verification, existing transaction/billing safeguards retained. Private feedback/support notices and closure receipt included. Backend and two migrations deployed; 69 support tests pass, signed-in desktop/mobile and live 401/wrong-email/direct-bypass checks pass. Complete closure tested with fixtures only; no customer accounts closed or messages sent. Frontend needs Publish.
- [open] Atlas/Allison live support guidance updates — separate earlier request; not part of this account-closure change.

- [done] Secure owner SMS relay: server-only config ending 1113 remains disabled/unverified; verification-gated alerts, exact 24-hour references, signed-only commands, consent guard, audit/dedup/rate limits and admin toggle implemented. 52 fixture tests pass; signed-in desktop/mobile checks pass; backend deployed. No real SMS, voice/routing changes or new Twilio console webhook required. Frontend needs Publish; activation requires owner code verification then enable.

- [done] Contact meeting popup: built-in weekday/time selector, name/email/phone/topic/details capture, saved private request and notification to calendar@updates.vendibook.com; no Calendly dependency. Internal end-to-end request VB-46C925D5 saved and email logged sent; 35 support tests and desktop/mobile preview checks pass. Backend deployed; frontend needs Publish.

- [done] Nov 26 article (permit delays → rent start) in preview with log; awaits owner Publish with Nov 24/25.

- [done] Charlotte 2024 food trailer (3b6f1f77) featured free until 2026-12-07 (hourly expiry job ends it); branded email with 3.7x views highlight sent to the seller.
- [done] Homepage BuyerMatch band: animation centred in the right half, side-by-side from tablet width up, band shorter. Preview only.

- [done] Report APPROVE financing clicks, checkout activity and whether follow-up emails go out (read-only).
- [done] Site fonts (Archivo headings, Plus Jakarta Sans body) applied to all emails; 124 email senders deployed, all 75 live template previews carry both fonts, 17 email tests pass.
- [done] Report whether featured listings get more views than non-featured (read-only).

- [done] Replace How It Works and Search backgrounds with owner-uploaded videos; Contact uses an 8-second animation of the supplied ice-cream truck photo. Preview only; verify playback and reduced-motion posters.

- [done] Removed the homepage financing band (Financing partner / APPROVE panel) and its dead imports and CSS; homepage verified in the preview with no gap, header Financing link and /financing page still working, 10 financing tests pass under vitest. Preview only; nothing published.

- [done] Owner picked Archivo (headings) + Plus Jakarta Sans (all other text) from the preview comparison; both bundled as WOFF2 in src/assets/fonts with CDN copies as fallback, tokens updated in src/index.css, Google Fonts links removed, comparison panel removed. Header/body/headline verified in the preview.

- [done] Financing and abandoned rental emails now offer personal callback and 30-minute sales-team meeting options; deployed both senders, authenticated live previews returned 200, 3 validation tests pass and Contact destinations verified. Meeting currently uses Allison to find a time (no direct Calendly URL configured); callback anchor change is preview-only. No customer emails sent or frontend published.

- [done] Email contact audit: canonical (866) 690-6227 and tel link reused across auth/transactional/marketing footers; 122 affected services deployed, 7 tests pass, authenticated live preview returns 200 with correct phone/link and no old number. No email sent or frontend published.

- [done] Strengthened national/TX/FL/CA rental snippets and city rental guidance (including Houston trailers), removed unsupported claims; 32 tests passed and desktop/mobile real listing navigation verified. Preview only; current Houston truck/trailer and LA truck city pages returned no local listings, so inventory remains a ranking constraint.

- [done] Focused outbound Atlas prompt/source/docs corrected and synced to same ID; protected agent/phone readback unchanged. Further outbound work stopped at owner request; no calls/SMS/publication.
- [done] Sofia Pro Soft confirmed across proportional text and top headings; removed cramped legacy spacing, verified actual heading font and desktop/mobile search filters without overflow. Preview only.

- [done] Growth Outreach prepare-only: separate agent agent_6701m5wwwxm0f3p8rf0hmmbc54j1 created/read back with ZRM and recording off; admin route and consent/batch/draft service deployed; 21 safety tests and build pass; authenticated provider read verified; live dispatch/SMS return 423. No leads seeded, calls/SMS/jobs or publication.
- [done] Outbound Atlas update: same agent agent_6701m5wwwxm0f3p8rf0hmmbc54j1 renamed "Atlas — Vendibook Outbound"; new prompt/first message/7 playbooks, 2 shared KB docs, 4 read-only tools (outbound-atlas-tools); inbound agents/phone unchanged on readback; dispatch/SMS still 423.
- [open] Growth Outreach future activation — requires separate outbound number, independent founder identity/approval, verified owner test number and legally reviewed lead consent, dispatch/opt-out persistence transport, SMS provider/A2P and privacy/data-use review. Import/evidence-to-batch flow not exercised with real leads; no real consented prospect supplied. Dispatch intentionally remains unimplemented and locked off.

- [done] Allison provider setup from cafec115f: separate Sarah female agent created, server ID saved (unused retired TaxJar secret removed for capacity), seven tools/prompt read back; Atlas prompt and 21 tools synced with voice/auth/existing tools preserved; token/config functions deployed; 122 Atlas tests + 2 Allison confirmation/stop tests and automatic build passed; Contact desktop/mobile, real text connection, pause and unavailable fallback checked.
- [open] Complete Allison activation and publish — requires verified existing customer-success Calendly event/connection access; no appropriate event type or availability verified, so no calendar tools attached and frontend not published. Real voice audition and natural spoken Atlas handoff remain unverified; browser handoff used the development tool hook with a real Allison text connection. Admin maintenance rejected the owner session with 403; use an existing admin session for future UI sync, without changing roles.

- [done] Buyer city rollout: source 045f70ab2 synced locally; exact inventory migration applied; six anonymous RPCs, real photos, mobile/dialog checks, isolated PostgreSQL and 16 focused tests passed; automatic build OK.
- [open] Publish buyer city frontend — blocked by 12 persisted preexisting critical findings and incomplete deep analysis; existing HEIC cover remains unsupported in Chromium on two city results. Details: docs/buyer-city-pages.md.

- [done] Operations console rollout schema and five services deployed; 23 focused tests, applied SQL checks and automatic build pass; unsigned and host access denied; city/SEO pages untouched.
- [open] Operations admin snapshot/participant delivery and public-landmark route verification — needs authorized admin/participant session; available owner session has host role only.
- [open] Publish operations frontend — held by 12 preexisting critical security findings and incomplete deep scan; SMS delivery reports also await TWILIO_AUTH_TOKEN; GA4 owner setup.

- [done] Meta Muse admin lead matching, provenance/consent, draft approval and no-send workflow; 58 focused tests pass, migrations applied and drafting endpoint deployed.
- [open] Meta Muse inference and live admin workflow verification — blocked by rotated META_MODEL_API_KEY and authorized admin session; Facebook Page setup/sending is a separate unconnected phase.

- [done] BuyerMatch seller intelligence: repaired missing services, locked/live dashboards, membership center, approved activation and attributable events.
- [open] BuyerMatch automated Muse transport and paid-member activation/Astra verification — requires approved Muse workflow and current member-owned campaign; frontend unpublished.
- [done] Make all Build Studio uploads private to manufacturer teams/admins as requested; no further Build Studio redesign work.

- [open] Premium homepage refresh using the attached tester feedback; preserve partner logos and existing search/voice behavior. Awaiting design selection.

- [done] Checkout agreement gate: keep the payment-side Payments Terms version aligned with the version saved by the checked agreement box.
- [done] PayPal seller connect (sandbox): partner Merchant ID 48R2DERT59KTA confirmed; status check now falls back to webhook-recorded connection data instead of erroring when PayPal status API is unavailable.
- [open] Rental checkout 10-bug fix — planned, not started; preserve sandbox PayPal + CAPTURE-only architecture.
- [open] Deploy reset_sandbox_listing admin action (exists in code, not deployed).
- [open] PayPal multiparty routing (PAYPAL_MULTIPARTY_ENABLED) + onboarding webhooks already firing (MERCHANT.ONBOARDING.COMPLETED verified working 2026-09-20).
- [open] Phase 2 PayPal dispute webhooks + automated evidence package.
- [open] Square disputes beyond refunds; SignNow UI triggers + counsel review of template text.
- [open] Rotate pasted Square production access token.
- [done] Preserve the selected PayPal Pay Later funding source through approval so review copy shows the order total, not a same-day charge.
- [done] Replace TaxJar with state sales-tax rates: TaxJar API was 403-rejecting every lookup, so all tax fell to the fallback table anyway. Removed the TaxJar integration from _shared/tax.ts; checkout now uses the published statewide base sales-tax rate table as the single source.
- [done] Homepage Featured row: raised the row from 8 to 12 listings (all live featured listings now show, currently 9).
- [done] Refresh /how-purchasing-works with the current documented post-purchase handoff and the premium warm-white payments/checkout presentation.
- [done] Seller-covered nationwide freight: show Free shipping on sale listing cards and hide the internal mileage/rate/cost from buyers while preserving the freight calculation.

- [done] AI risk checker on messages/offers + admin email alert
- [done] Plaid identity verification right after sign-up (free, required for all members), then back to intended page
- [done] Remove Lionel Yates' flagged off-platform message (843909fouty71three) and warn him to keep booking on Vendibook for user/seller safety.
- [done] Ad campaign: targeted TX/FL/CA/GA; campaign created and activated 2026-10-24
- [done] Site-wide support phone number changed to (866) 690-6227: 24 site files, 6 email functions, 4 shared email modules, llms.txt and Atlas/Allison prompt copies updated; 120 backend email functions redeployed; footer, Contact, FAQ, legal and SMS pages verified in preview; build OK. Not published.
- [open] /legal/subscription-terms still shows the old number — that stored legal document is frozen once published, so fixing it means publishing a new version of the document; awaiting owner go-ahead.
- [open] The live phone-support agent prompt on ElevenLabs still quotes the old number — repo copies are updated; syncing the deployed prompt needs owner go-ahead.

- [done] Mobile search UI audit: both search entry points checked at 320/390/430px; header, touch targets, filter sheet, duplicate bottom controls, titles and pagination improved; no search or payment logic changes.
- [ ] Ad images: use REAL listing photos + uploaded logo (owner request 2026-10-26)

- [x] Facebook tracking for paid rental bookings (consent-gated) — needs publish
- [ ] Renter ads campaign (Meta): wording, images, budget, create paused

- [done] Financing/contact meeting links use the built-in request popup; no Calendly URL or authorization is required.
- [x] Read-only diagnosis: inbound Atlas transfer_to_support 0ms failure (no edits)

- [~] (PricePilot success path blocked: no non-customer Pro test account) Safe end-to-end backend checks of deployed PricePilot appraisal and PermitPath research/save (no Dennis login, no customer data); fix gaps

- [x] Avenir font loads same-origin on preview/live so hero + body text never fall back (2026-11-05)
- [x] Bundle Avenir as WOFF2 so it loads in every browser (user saw fallback font on Windows Chrome)
- [x] Homepage Guarantee section: warm white glass restyle (rounded translucent cards, no step numbers) + "Know what happens after you buy from Vendibook" button opening a glass popup with the order-journey image; old AFTER YOU BUY section removed from homepage only (2026-11-05)
- [x] How It Works page: same warm white glass restyle (hero, flow cards, fulfillment, buyer/seller, ecosystem, rent/host, final CTA), numbered steps removed, after-you-buy band replaced by the glass popup button; phone hero actions cleared of the floating assistant (2026-11-05)
- [ ] Footer bottom lines ("SMS Terms", "Text message preferences") sit behind the fixed phone bottom nav on homepage AND /how-it-works — pre-existing site-wide; needs owner go-ahead to add bottom clearance in the shared Footer

- [done] Guest checkout reminders: signed-out buyers/renters can leave just an email on checkout step 1 (guest_checkout_drafts via save-guest-checkout-draft); the 2h/24h sweep now emails them unless they unsubscribed, sent a guest request, signed in and continued, or bought/booked. Save flow verified in preview for a sale and a rental; guest reminder send not yet exercised end-to-end (needs a 2h-old draft). Frontend not published.
- [done] Financing contacts saved after the 2026-11-05 APPROVE switch now say "approve" (1 record relabeled; 8 older Equinox-era records kept as history); new contacts default to APPROVE.

- [done] Texted Nicole Jacoby (VB-931D779D) as Alison: publish issue fixed, thanks for patience. Atlas follow-up tickets now save the caller's phone so Admin → Support call/text buttons work.
- [done] Nicole's draft "26' Mobile Kitchen" size corrected to 26' L × 7' W × 7'6" H (was 3,612 × 84 × 90 ft). Cause: listing-editor feet boxes turned a first "1/2/3" into 12/24/36 while typing; fixed with a dedicated feet field + "did you mean" hint. Height 7'6" likely interior — confirm with her.
- [ ] 19 published + 7 draft + 1 archived listings have impossible sizes from the same typing bug (needs owner go-ahead to correct each one)
- [done] 2026-11-09 blog article food-truck-vs-food-trailer-rental-costs-2026 added (preview; needs Publish). Next: Nov 10 commissary requirements article.

- [x] 2026-11-12 Passion Empanadas (VB-30690E24): Featured checkout picks a live listing instead of dead-ending; Help Center "Start a chat" opens Allison. Live callback to Gabe still owed by the team. Needs Publish.

- [done] First Square rental (Nikola, ecb9fbb8): approval email now lists FL tax and the exact $3,647.35 due; payment screen itemizes rental, fee, deposit, tax (needs Publish); rental end time now saved so completion/payout review works; deposit refunds stay manual.
- [done] Answered: rental length is 6 days, Dec 28 2026 – Jan 2 2027.
- [done] Texted Miguel (host, booking ecb9fbb8) the approve-request link after the owner confirmed he agreed to texts (consent recorded as given to the support team)
- [done] Booking ecb9fbb8 watch: admin (…1113) gets one text the moment Miguel approves/declines; Miguel gets one reminder at 8:55 PM ET Nov 16 if still pending (booking-approval-watch)
- [done] 2026-11-16 blog article long-term-food-trailer-rental-pricing-2026 added (preview; needs Publish). Owner confirmed 2026-11-16: Pro does NOT discount the rental host fee — 12.9% only; article uses 12.9%.
- [done] 2026-11-17 blog article food-truck-rental-utilization-profit-2026 added (preview; needs Publish). Uses 12.9% host fee for both plans; renter fee separate.
- [done] Stale 10.9% "Pro host fee" copy corrected to 12.9% in the three places the owner approved: host explainer (where /become-a-host lands, 2 spots), Fee Breakdown help article (2 lines), and the homepage seller note. Verified live in preview: /how-it-works-host, /become-a-host and /help/payout-timing-fees show 12.9% and no 10.9%; new test src/test/payments/hostFeeCopy.test.ts (6 tests) guards it. Note: HomeExplainer.tsx is not imported anywhere — its copy was corrected but it renders nowhere. Needs Publish.

- [done] Support email migration: correct Resend team verified updates.vendibook.com for sending + receiving; existing signed webhook now includes email.received. Removed the other product's project-level key override and deployed the receiving lookup. Internal mailbox-only test sent, received and saved as private support ticket VB-1BB6B81E. No customer email; website contact-copy changes still follow normal Publish.

- [done] Dennis Scott: live Square $79 renewal verified; existing included credit applied through Dec 29 2026 23:59:59 UTC, same active promotion, one $0 purchase. Early-renewal synchronization corrected; 34 tests pass. BuyerMatch included, existing campaign pending activation; no outreach or email. Billing provider label corrected in preview (needs Publish).
- [open] Dennis signed-in dashboard verification — blocked because customer-session approval is unavailable; database entitlement/ownership and dashboard rules verified without impersonation.
- [done] Secure admin SMS inbox: reused Twilio logs/guards; added admin-private history, verified matching, search, unread/action state, replies, repaired signed delivery callbacks and hourly paginated reconciliation. Ten blank statuses verified delivered; one support message recovered; OTPs excluded. 28 focused tests pass; signed-in desktop/mobile checks pass. Backend deployed; frontend needs Publish. No real SMS or routing/agent changes.
- [done] Dec 5 support sweep: 16 held guest/seller messages relayed (branded concierge email, contact details removed); Dallas, Oregon kitchen texter answered by SMS.
- [open] Fairfield seller reply pointing buyer to an outside broker — waits on owner decision. Nikola's two held member chat messages (viewing/address) and Chicago seller outreach still unsent.

- [done] Dec 5 follow-ups: Nikola's two held chat messages relayed to Miguel in app chat; Chicago (Joseph S.) outreach emailed to both sellers via Resend (01a247b3-2c56…, 01a247b3-3c42…). Fairfield seller's broker reply not relayed (owner said no).
- [done] Pro + Featured upsell email: website-style glowing redesign, sent to all 180 eligible sellers (0 failed), logged in blog_campaign_sends.

- [open] Joseph S. (Frankfort IL, support thread a8476a39…): questions sent to Daniel H. + Mauricio G. Dec 5 (01a247b3-2c56…, 01a247b3-3c42…), and to comparable sellers Paola I. (6e0aeb5d, 01a25bed-f27a…) + Steven P. (c5958a1c, 01a25bed-f998…) Dec 9. Paola's answers relayed to Joseph (01a25c6b-f879…, clicked); Paola told ACH payout is available (01a25c6b-f1da…, opened); neither resent. Dec 10: Steven's verified answers relayed to Joseph (01a25dde-b535…, delivered) and lease/deposit/terms/lease-to-own questions sent to Steven (01a25dde-b75b…, delivered). Still open: Steven's Apr–Oct 2027 terms and Joseph's purchase/lease decision.
- [done] Dec 10 reconciliation: Clarissa received verified Freight/PayPal/APPROVE guidance (01a25ddf-545e…, delivered), callback VB-4A1AE7A8 saved for Thu 10 AM ET and support-only notice delivered (01a25dde-ba4e…); Jessica's opened seller relay not duplicated. William's Facebook direction removed and legitimate reply released to Leah (copy 83920b28…; app email sent). Ben's clean question released to Adam (01a25ddf-584a…, opened). Two Austin duplicate holds marked already handled using Dec 2 evidence; guest/member/booking hold queues now zero. No new inbound SMS or newer external support reply. Ricardo VB-B2CB6532, Leon VB-F234DCD8 and Daniel VB-12234C54 still require human callbacks; no call completed.

- [done] 2026-12-30 Maps cost: location boxes look a place up only when picked; pages opened from a link make no lookup (needs Publish for the form changes).
- [done] 2026-12-30 Test sign-up test142vendibook@mail.tm disabled (sign-in blocked + suspended). Throwaway email services refused at sign-up in the database (blocked_email_domains, 78 services); sign-up forms show a clear message (needs Publish).
