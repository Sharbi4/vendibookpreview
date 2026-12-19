import { ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Owner 2026-12-19: shown wherever buyers and sellers message each other. */
export const PAYMENT_PROTECTION_REMINDER = 'Your transaction is protected when you pay through Vendibook.';

export function PaymentProtectionNote({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-start gap-1.5 text-xs leading-5 text-muted-foreground', className)}>
      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span>{PAYMENT_PROTECTION_REMINDER}</span>
    </p>
  );
}

export default PaymentProtectionNote;
