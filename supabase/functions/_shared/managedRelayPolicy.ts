import { maskContactDetails } from './contactPatterns.ts';

export function relayDisplayName(value: string, fallback = 'Buyer') {
  const clean = maskContactDetails(value).replace(/\[contact removed\]/g, '').replace(/[^\p{L}\p{M}' -]/gu, '').trim();
  const words = clean.split(/\s+/).filter(Boolean);
  return words.length ? `${words[0]}${words.length > 1 ? ` ${words[words.length - 1][0]}.` : ''}`.slice(0, 80) : fallback;
}

export function relayVisible(message: { sender_role: string; recipient_role?: string | null; sent_at?: string | null }, role: string) {
  return role === 'support' || message.sender_role === role || (!!message.sent_at && (message.sender_role !== 'support' || message.recipient_role === role));
}

export function relayBody(message: { body: string; released_body?: string | null; sent_at?: string | null }, admin: boolean) {
  return admin ? message.body : maskContactDetails(message.sent_at ? message.released_body ?? '' : message.body);
}

export function relayEmailContent(recipientRole: string, sender: string, screenedBody: string, threadId: string, replyKey: string) {
  const paragraphs = [screenedBody, 'Reply directly to this email.'];
  const footnote = `Conversation reference: VB-${threadId}. Payments stay online through Vendibook.`;
  return {
    replyTo: `relay-${replyKey}@updates.vendibook.com`,
    text: [`${sender} sent you a message`, screenedBody, 'Reply directly to this email.', footnote].join('\n\n'),
    props: {
      heading: `${sender} sent you a message`, paragraphs, footnote,
      ...(recipientRole === 'guest' ? {} : {
        ctaLabel: 'View conversation', ctaUrl: `https://vendibook.com/inquiries/${threadId}`,
      }),
    },
  };
}

const REVIEW_PATTERNS = [
  /(https?:|www\.|[a-z0-9]\.(com|net|org|io|co|app|me|ly)([^a-z]|$))/i,
  /(zelle|venmo|cash ?app|paypal\.me|western union|moneygram|wire transfer|crypto|bitcoin|gift ?card|whats ?app|telegram|signal app|wechat|facebook marketplace|text me|call me|my number|my cell|outside (of )?vendibook|off (the )?(site|platform))/i,
];

/** Clean listing messages are relayed automatically; anything that would need redaction or looks off-platform waits for a person. */
export function autoRelayEligible(body: string) {
  const text = (body ?? '').trim();
  if (!text || text.length > 5000) return false;
  if (maskContactDetails(text) !== text) return false;
  return !REVIEW_PATTERNS.some(p => p.test(text));
}
