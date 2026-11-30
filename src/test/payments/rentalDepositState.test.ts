import { expect, it } from 'vitest';
import { capturedSquareRentalDeposit, squareDepositRefundGuard } from '../../../supabase/functions/_shared/rentalDepositState';
it('records the $3,000 rental deposit only after completed Square capture',()=>{
 const record={booking_request_id:'booking',deposit_cents:300000};
 expect(capturedSquareRentalDeposit(record,{provider:'square',status:'COMPLETED',captureId:'sq-payment'})).toEqual({deposit_status:'charged',deposit_charge_id:'sq-payment'});
 expect(capturedSquareRentalDeposit(record,{provider:'square',status:'PENDING',captureId:'sq-payment'})).toEqual({});
 expect(capturedSquareRentalDeposit({...record,deposit_cents:0},{provider:'square',status:'COMPLETED',captureId:'sq-payment'})).toEqual({});
});
it('holds the deposit until the rental is paid and completed',()=>{
 expect(squareDepositRefundGuard({payment_provider:'square',status:'approved',payment_status:'paid'})?.code).toBe('rental_not_completed');
 expect(squareDepositRefundGuard({payment_provider:'square',status:'completed',payment_status:'unpaid'})?.code).toBe('rental_not_completed');
});
it('requires a manual Square refund even after completion',()=>{
 expect(squareDepositRefundGuard({payment_provider:'square',status:'completed',payment_status:'paid'})?.code).toBe('manual_square_refund_required');
});