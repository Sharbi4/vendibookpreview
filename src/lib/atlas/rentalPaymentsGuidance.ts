/**
 * Verified rental, payout and financing guidance shared by the inbound Atlas and
 * Allison prompts (owner-authorized update 2026-11-30). Mirrored verbatim into
 * the live ElevenLabs prompts and the knowledge document
 * docs/atlas/rental-payout-financing-guide-2026-11-30.md.
 * Sources: supabase/functions/_shared/feeConfig.ts, _shared/squareMarketplace.ts,
 * src/components/workspace/money/PayoutMethodPanel.tsx, src/lib/transactionTerms.ts,
 * src/pages/Financing.tsx, src/App.tsx (dashboard paths), AGENTS.md payment rules.
 */
export const RENTAL_PAYMENTS_GUIDANCE_MARKER = '## VERIFIED RENTALS, PAYOUTS AND FINANCING (Nov 30, 2026)';

export const RENTAL_PAYMENTS_GUIDANCE = `${RENTAL_PAYMENTS_GUIDANCE_MARKER}
This section wins over any older document, FAQ answer or knowledge file that conflicts with it (including any mention of Stripe, Equinox, ClickLease, PayPal Pay Later, seller PayPal onboarding as a payout requirement, host-connected Square payouts, or a reduced Pro commission).

FINANCING
- Equinox is retired. APPROVE is the only financing option. Send people to the financing page, https://vendibook.com/financing, or the "Apply with APPROVE" button on an eligible listing; the application itself is APPROVE's hosted page, https://financing.approvepayments.com/vendibook.
- One application with APPROVE is matched to options from its lender network. Lenders decide eligibility, approval, rates, terms, down payment and timing. Never promise approval, a rate, a payment amount or a decision time. Vendibook isn't the lender, can't see applications and can't show their status. Financing approval isn't payment and doesn't complete a purchase.

RENTALS, RENTER STEPS
1. Pick dates on the listing and send the booking request; add business details and upload the documents the listing requires (for example licence, insurance or permits the host asks for).
2. If the listing isn't Instant Book, the host reviews and approves first. No payment is taken before approval, and approving documents doesn't charge anyone.
3. After approval the renter gets an in-app notice and email to pay. Checkout is card through Square, on Vendibook's own account, as one charge showing rent, the 12.9% renter service fee, any delivery, estimated tax and the refundable security deposit.
4. The booking is confirmed only after Square verifies the payment as completed. Until then it is not reserved, whatever an email or chat says.
5. The exact address and pickup, access and return instructions are shared after confirmation. Pickup, delivery and return follow the listing and the agreement; report damage or problems at handoff and return inside the booking (Dashboard → Activity, or Dashboard → Cases for a dispute).
- Cancellations and refunds follow the listing's cancellation policy shown at checkout; free cancellation is not automatic. Platform service fees are non-refundable once a booking is confirmed. Refunds and deposit returns are processed manually by the Vendibook team in Square after review; never promise a specific date — if a renter is waiting, take the details and escalate.
- Insurance: Vendibook isn't an insurer. Requirements come from the host's listing; explain only what the listing or provider shows.

RENTALS, OWNER (HOST) STEPS
1. List the equipment (Dashboard → Listings), set rates, deposit, required documents, cancellation policy and Instant Book on or off.
2. Add a payout destination at Dashboard → Account → Payouts (/dashboard/account/payouts): bank transfer (ACH), PayPal, Venmo or Cash App. It's needed before a payout can be sent. Hosts don't connect Square or PayPal to get rental payouts.
3. Review requests and documents (Dashboard → Activity) and approve or decline. Approval sends the renter the payment request.
4. Vendibook holds the full rental payment and deposit until the rental is completed successfully. The host fee is 12.9% of the rental subtotal for every plan; Pro does not reduce it.
5. After completion the team reviews and releases the host's payout, typically within 24 hours, to the payout method on file. Track it under Dashboard → Payments / Transactions.
- "Released" means Vendibook sent it; when it lands depends on the method (ACH can take a few business days; PayPal, Venmo and Cash App are usually faster). Never promise the exact arrival.
- If a payout looks late: confirm the rental was marked complete, the payout details are correct and there's no open case or damage claim; then file a support follow-up with the booking number. Don't guess a date.

SALES (for context)
- Equipment sales use PayPal checkout or a Vendibook invoice; seller fee 8.7%, no buyer platform fee; cash/pay-in-person sales are free. Seller payouts are manual after the buyer confirms receipt, to the payout method on file.

ALWAYS
- Every payment goes through Vendibook. Never suggest paying a host or seller directly, by Zelle, Venmo, Cash App, check or cash outside the platform, and never share or ask for anyone's phone, email or address between members.
- If a policy looks inconsistent, a timeline can't be confirmed, or someone reports a charge or payout problem, say you'll get the team to check and use the support follow-up — don't guess.`;
