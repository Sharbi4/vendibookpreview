/** Email replies to a conversation's private reply address are delivered automatically, like any other message. */
const RELAY_ADDRESS = /^relay-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})@updates\.vendibook\.com$/;

function address(value: unknown): string {
  if (typeof value !== 'string') return '';
  return (value.match(/<([^<>]+)>/)?.[1] ?? value).trim().toLowerCase();
}

/** The private reply key the email was addressed to, if any. */
export function relayReplyKey(to: unknown, cc: unknown = []): string | null {
  for (const value of [to, cc].flatMap(v => Array.isArray(v) ? v : [v])) {
    const match = address(value).match(RELAY_ADDRESS);
    if (match) return match[1];
  }
  return null;
}

/** Keep only what the person wrote: drop the quoted earlier email and its "On … wrote:" line. */
export function replyTextOnly(text: string): string {
  const body = (text ?? '').replace(/\r\n?/g, '\n');
  const cuts = [
    /^[^\n]{0,200}\n?[^\n]{0,200}hello@updates\.vendibook\.com/m,
    /^(On|Le|El|Am|Il)\s[^\n]*(\n[^\n]*){0,2}?\b(wrote|a écrit|escribió|schrieb|ha scritto)\s*:/m,
    /^-{2,}\s*(Original Message|Forwarded message)/mi,
    /^From:\s[^\n]*\n(Sent|Date|To):/m,
    /^>/m,
  ].map(pattern => body.search(pattern)).filter(index => index >= 0);
  return (cuts.length ? body.slice(0, Math.min(...cuts)) : body).replace(/\n{3,}/g, '\n\n').trim().slice(0, 5000);
}

async function stableId(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))).slice(0, 16);
  bytes[6] = (bytes[6] & 15) | 80;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export type RelayReplyResult = { status: 'delivered'; messageId: string } | { status: 'undeliverable'; reason: string };

/**
 * Save an email reply as the next message in its conversation. The insert queues automatic
 * delivery to the other participant; the same received email never creates a second message.
 */
export async function ingestRelayReply(db: any, received: Record<string, any>): Promise<RelayReplyResult> {
  const key = relayReplyKey(received.to, received.cc);
  if (!key || typeof received.id !== 'string') return { status: 'undeliverable', reason: 'no_reply_address' };
  const { data: thread, error } = await db.from('managed_inquiries')
    .select('id,host_id,closed_at,seller_reply_key,guest_reply_key')
    .or(`seller_reply_key.eq.${key},guest_reply_key.eq.${key}`).maybeSingle();
  if (error) throw new Error('Conversation lookup failed');
  if (!thread) return { status: 'undeliverable', reason: 'unknown_conversation' };
  if (thread.closed_at) return { status: 'undeliverable', reason: 'conversation_closed' };
  const body = replyTextOnly(typeof received.text === 'string' ? received.text : '');
  if (!body) return { status: 'undeliverable', reason: 'empty_reply' };
  const seller = thread.seller_reply_key === key;
  const { data: messageId, error: appendError } = await db.rpc('append_managed_inquiry_message', {
    p_inquiry: thread.id, p_role: seller ? 'seller' : 'guest', p_actor: seller ? thread.host_id : null,
    p_body: body, p_request: await stableId(`relay-reply:${received.id}`),
  });
  if (appendError || !messageId) return { status: 'undeliverable', reason: 'not_saved' };
  await db.from('managed_inquiry_messages').update({ source_email_id: received.id }).eq('id', messageId).is('source_email_id', null);
  return { status: 'delivered', messageId };
}
