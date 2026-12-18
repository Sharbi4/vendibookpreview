import { describe, expect, it } from 'vitest';
import { sellerQuickReplies, APPROVE_FINANCING_URL } from '../../../supabase/functions/_shared/sellerQuickReplies';
import { relayEmailContent } from '../../../supabase/functions/_shared/managedRelayPolicy';
import { autoDeliveryText } from '../../../supabase/functions/_shared/managedRelayPolicy';

describe('seller quick reply decisions', () => {
  it('uses APPROVE and its official financing portal without guaranteed terms', () => {
    const reply = sellerQuickReplies('Is financing available?').find(r => r.id === 'financing');
    expect(APPROVE_FINANCING_URL).toBe('https://financing.approvepayments.com/vendibook');
    expect(autoDeliveryText(reply?.text ?? "")).toBe(reply?.text);
    const email = relayEmailContent('guest','Seller',reply?.text ?? '', 'thread','key');
    expect(email.props.secondaryCtaUrl).toBe(APPROVE_FINANCING_URL);
    expect(email.text).toContain(APPROVE_FINANCING_URL);
  });
  it('never converts this buyer’s $20k down into a total-price acceptance', () => {
    const replies = sellerQuickReplies('We can pay $20k down right away.');
    expect(replies.some(r => r.id === 'offer')).toBe(false);
    expect(replies.some(r => r.id === 'down-payment')).toBe(true);
  });
  it('only drafts acceptance for an explicit $20,000 total offer', () => {
    expect(sellerQuickReplies('I offer $20,000 total.').find(r => r.id === 'offer')?.text).toContain('$20,000');
    expect(sellerQuickReplies('My budget is $20,000.').some(r => r.id === 'offer')).toBe(false);
  });
  it('seller email choices navigate to editable drafts, not send endpoints', () => {
    const email = relayEmailContent('seller','Clarissa C.','We can pay $20k down right away.','thread','key');
    expect(email.props.replyOptions.map(r => r.url)).toContain('https://vendibook.com/inquiries/thread?reply=financing');
    expect(email.props.replyOptions.some(r => r.url.endsWith('reply=offer'))).toBe(false);
    expect(relayEmailContent('guest','Seller','Hello','thread','key').props.replyOptions).toEqual([]);
  });
});