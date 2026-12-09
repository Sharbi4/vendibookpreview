/** Shared, editable seller drafts. Selecting one never commits a transaction. */
export const APPROVE_FINANCING_URL = 'https://financing.approvepayments.com/vendibook';

export function sellerQuickReplies(buyerMessage: string) {
  const replies = [
    { id: 'financing', label: 'APPROVE financing', text: 'You can explore financing through APPROVE using Vendibook’s financing page. Lenders determine eligibility, available offers and terms; financing is not guaranteed.' },
    { id: 'shipping', label: 'Vendibook shipment', text: 'We can coordinate a shipment request through Vendibook. Please share your destination city and ZIP here so shipping options, cost and timing can be confirmed before we make arrangements.' },
    { id: 'pickup', label: 'Arrange pickup', text: 'We can arrange pickup through Vendibook. What dates would work for you? We can confirm the details here before scheduling.' },
  ];
  // A down payment is never a purchase-price offer. Require an explicit total offer.
  const total = buyerMessage.match(/\b(?:offer(?:ing)?|pay)\s+\$([\d,]+(?:\.\d{1,2})?)\s*(k)?\s*(?:total|for (?:the )?(?:truck|trailer|listing))\b/i);
  if (total) {
    const amount = Number(total[1].replace(/,/g, '')) * (total[2] ? 1000 : 1);
    if (Number.isFinite(amount) && amount > 0) {
      const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(amount);
      replies.push({ id: 'offer', label: `Accept ${formatted} total`, text: `I can accept your ${formatted} total purchase-price offer, subject to confirming the sale details through Vendibook. Shipping and any applicable taxes will be confirmed separately. Please continue through Vendibook to finalize the purchase.` });
    }
  } else if (/\$[\d,.]+\s*k?\s*down\b/i.test(buyerMessage)) {
    replies.push({ id: 'down-payment', label: 'Discuss down payment', text: 'Thank you for sharing your available down payment. That is not the total purchase price. You can explore financing for the remaining amount through APPROVE; lenders determine eligibility and terms. We can confirm the purchase details here on Vendibook.' });
  }
  return replies;
}