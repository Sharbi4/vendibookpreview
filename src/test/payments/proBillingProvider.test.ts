import { describe, expect, it } from 'vitest';
import { matchesProduct, resolveSubscriptionProvider } from '@/hooks/useSubscriptionManagement';
describe('Dennis Pro billing scope', () => {
  const sub = { tier: 'pro', status: 'active', payment_provider: 'square', current_period_end: '2026-12-29T23:59:59Z' };
  it('resolves the paid Square membership as Square, not PayPal', () => expect(resolveSubscriptionProvider(sub)).toBe('square'));
  it('keeps the Pro membership distinct from other products', () => { expect(matchesProduct(sub,'pro')).toBe(true); expect(matchesProduct(sub,'permit_path_plus')).toBe(false); });
  it('does not revive historical billing over the current provider', () => expect(resolveSubscriptionProvider({ ...sub, stripe_subscription_id: 'historical-only' })).toBe('square'));
});