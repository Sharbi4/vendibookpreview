/** Support intake never infers an inquiry from the subject, body or sender. */
export const SUPPORT_INBOX = 'support@updates.vendibook.com';
export const LEGACY_SUPPORT_INBOX = 'support@vendibook.com';
export function emailAddress(value: unknown): string {
  if (typeof value !== 'string') return '';
  const address = (value.match(/<([^<>]+)>/)?.[1] ?? value).trim().toLowerCase();
  return /^[^\s<>@]+@[^\s<>@]+$/.test(address) ? address : '';
}
export function supportRoute(to: unknown, cc: unknown = []): 'support' | 'relay' | 'ignore' {
  const addresses = [to, cc].flatMap(v => Array.isArray(v) ? v : [v]).map(emailAddress);
  // Support wins even when a private inquiry address is also copied.
  if (addresses.some(a => a === SUPPORT_INBOX || a === LEGACY_SUPPORT_INBOX)) return 'support';
  if (addresses.some(a => /^relay-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@updates\.vendibook\.com$/.test(a))) return 'relay';
  return 'ignore';
}
/**
 * Vendibook's own automated senders. Copies of internal notices that reach the
 * support inbox (admin alerts, digests, review notices) already have a source
 * record, so they must never become customer-service tickets.
 */
export function isInternalNoticeSender(from: unknown): boolean {
  const address = emailAddress(from);
  if (!address) return false;
  const [local, domain] = address.split('@');
  if (domain === 'updates.vendibook.com' || domain === 'notify.vendibook.com') return true;
  return domain === 'vendibook.com' && /^(no-?reply|notifications?|alerts?|hello)$/.test(local);
}
/** Preserve private inquiry Reply-To and unrelated corporate addresses. */
export function supportReplyTo(value?: string): string {
  return !value || emailAddress(value) === LEGACY_SUPPORT_INBOX ? SUPPORT_INBOX : value;
}
export async function verifyResendSignature(secret: string, id: string, timestamp: string, body: string, signatures: string, now = Date.now()): Promise<boolean> {
  const seconds = Number(timestamp);
  if (!id || !/^\d+$/.test(timestamp) || !Number.isFinite(seconds) || Math.abs(now / 1000 - seconds) > 300) return false;
  try {
    const bytes = Uint8Array.from(atob(secret.replace(/^whsec_/, '')), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', bytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const message = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
    for (const signature of signatures.split(' ')) {
      const [version, encoded] = signature.split(',');
      if (version !== 'v1' || !encoded) continue;
      const candidate = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
      if (await crypto.subtle.verify('HMAC', key, candidate, message)) return true;
    }
  } catch { return false; }
  return false;
}
async function stableId(value: string): Promise<string> {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))).slice(0, 16);
  bytes[6] = (bytes[6] & 15) | 80;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
/** Save first, admin notifications second; never send, relay, or cancel anything. */
export async function ingestSupportEmail(db: any, received: Record<string, any>) {
  if (supportRoute(received.to, received.cc) !== 'support') return { ignored: true };
  if (typeof received.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(received.id)) throw new Error('Invalid received email id');
  const sender = emailAddress(received.from);
  if (!sender) throw new Error('Missing received sender');
  // Our own notices are not customer requests: no ticket, no admin notification.
  if (isInternalNoticeSender(sender)) return { ignored: true, reason: 'internal_notice' };
  const body = typeof received.text === 'string' && received.text.trim()
    ? received.text : `[No plain-text body; review original in Resend]\n${typeof received.html === 'string' ? received.html : ''}`;
  if (body.length > 200000) throw new Error('Received email exceeds private intake limit');
  const id = await stableId(`support-email:${received.id}`);
  const subject = typeof received.subject === 'string' ? received.subject : 'Support email';
  const row = {
    id, user_id: null, source: 'email', request_id: `resend:${received.id}`,
    feature_area: 'other', category: /\bcancel(?:lation|ling|led)?\b|\brefund\b/i.test(subject + '\n' + body) ? 'cancellation_request' : 'general',
    priority: 'normal', status: 'new', title: subject.slice(0, 200) || 'Support email',
    description: body, reply_email: sender,
    browser_info: { channel: 'resend_email_received', received_email_id: received.id, received_at: received.created_at ?? null, recipient: SUPPORT_INBOX, attachment_count: Array.isArray(received.attachments) ? received.attachments.length : 0 },
  };
  // Existing primary key ensures atomic deduplication under retries/concurrency.
  const { error } = await db.from('support_tickets').insert(row);
  if (error && error.code !== '23505') throw new Error('Private support ticket persistence failed');
  if (error) {
    const { data: existing, error: lookupError } = await db.from('support_tickets').select('id,request_id').eq('id', id).maybeSingle();
    if (lookupError || existing?.request_id !== row.request_id) throw new Error('Private support deduplication failed');
  }
  const { data: admins, error: adminError } = await db.from('user_roles').select('user_id').eq('role', 'admin');
  if (adminError) throw new Error('Private support notification lookup failed');
  for (const admin of admins ?? []) {
    const { error: noticeError } = await db.from('notifications').upsert({
      id: await stableId(`support-email-notice:${received.id}:${admin.user_id}`),
      user_id: admin.user_id, type: 'support_ticket', title: 'New support email',
      message: 'A private email needs review in Support.', link: `/admin/support?ticket=${id}`,
    }, { onConflict: 'id', ignoreDuplicates: true });
    if (noticeError) throw new Error('Private support notification persistence failed');
  }
  return { ticketId: id, duplicate: !!error };
}