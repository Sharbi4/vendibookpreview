import { maskContactDetails, hideLinks } from './contactPatterns.ts';
import { sellerQuickReplies, APPROVE_FINANCING_URL } from './sellerQuickReplies.ts';

/** Owner 2026-12-19: shown wherever buyers and sellers message each other. */
export const PAYMENT_PROTECTION_REMINDER = 'Your transaction is protected when you pay through Vendibook.';

export function relayDisplayName(value: string, fallback = 'Buyer') {
  const clean = maskContactDetails(value).replace(/\[contact removed\]/g, '').replace(/[^\p{L}\p{M}' -]/gu, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  return words.length ? `${words[0]}${words.length > 1 ? ` ${words[words.length - 1][0]}.` : ''}`.slice(0, 80) : fallback;
}

export function relayVisible(message: { sender_role: string; recipient_role?: string | null; sent_at?: string | null }, role: string) {
  return role === 'support' || message.sender_role === role || (!!message.sent_at && (message.sender_role !== 'support' || message.recipient_role === role));
}

export function relayBody(message: { body: string; released_body?: string | null; sent_at?: string | null }, admin: boolean) {
  return admin ? message.body : message.sent_at ? message.released_body ?? '' : message.body;
}

export function relayEmailContent(recipientRole: string, sender: string, screenedBody: string, threadId: string, replyKey: string) {
  const paragraphs = [screenedBody, 'Reply directly to this email.'];
  const replyOptions = recipientRole === 'seller' ? sellerQuickReplies(screenedBody).map(reply => ({
    label: reply.label, url: `https://vendibook.com/inquiries/${threadId}?reply=${reply.id}`,
  })) : [];
  // Canonical partner CTA is generated here, never accepted as an untrusted message link.
  const financing = recipientRole === 'guest' && /\bAPPROVE\b/.test(screenedBody) && /financing/i.test(screenedBody);
  const footnote = `Conversation reference: VB-${threadId}. ${PAYMENT_PROTECTION_REMINDER}`;
  return {
    replyTo: `relay-${replyKey}@updates.vendibook.com`,
    text: [`${sender} sent you a message`, screenedBody, 'Reply directly to this email.', ...replyOptions.map(reply => `${reply.label}: ${reply.url}`), ...(financing ? [`Explore APPROVE financing: ${APPROVE_FINANCING_URL}`] : []), footnote].join('\n\n'),
    props: {
      heading: `${sender} sent you a message`, paragraphs, footnote, replyOptions,
      ...(financing ? { secondaryCtaLabel: 'Explore APPROVE financing', secondaryCtaUrl: APPROVE_FINANCING_URL } : {}),
      ...(recipientRole === 'guest' ? {} : {
        ctaLabel: 'View conversation', ctaUrl: `https://vendibook.com/inquiries/${threadId}`,
      }),
    },
  };
}

/** Every message is delivered automatically and person to person: phone numbers and emails stay as written; only web links are hidden. */
export function autoDeliveryText(body: string) {
  return hideLinks(body ?? '').trim();
}
