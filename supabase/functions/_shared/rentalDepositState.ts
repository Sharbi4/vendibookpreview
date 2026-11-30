/** Used only after provider capture verification; never interprets browser success. */
export function capturedSquareRentalDeposit(record: { deposit_cents?: number; booking_request_id?: string | null }, facts: { provider?: string; status: string; captureId: string }) {
  if (facts.provider !== 'square' || facts.status !== 'COMPLETED' || !facts.captureId || !record.booking_request_id || !Number.isSafeInteger(record.deposit_cents) || (record.deposit_cents ?? 0) <= 0) return {};
  return { deposit_status: 'charged', deposit_charge_id: facts.captureId };
}
export function squareDepositRefundGuard(booking: { payment_provider?: string; status?: string; payment_status?: string }) {
  if (booking.payment_provider !== 'square') return null;
  if (booking.status !== 'completed' || booking.payment_status !== 'paid') return { status: 409, code: 'rental_not_completed', error: 'The rental must be completed and paid before the deposit can be returned.' };
  return { status: 409, code: 'manual_square_refund_required', error: 'Vendibook returns Square deposits manually after rental completion. An administrator must verify and record the refund in the payment workflow.' };
}