/* eslint-disable @typescript-eslint/no-explicit-any -- small service-client boundary, unit tested with an in-memory double */

export interface TwilioMessage {
  sid: string;
  from: string;
  to: string;
  body: string;
  direction: string;
  num_media?: string;
  status: string;
  error_code?: string | number | null;
  date_created: string;
  date_updated?: string | null;
  date_sent?: string | null;
}

export interface TwilioPage {
  messages?: TwilioMessage[];
  next_page_uri?: string | null;
}

/** Authentication and one-time codes never belong in a support conversation. */
export function isSensitiveSmsBody(body: unknown): boolean {
  return /\b(?:verification|authentication|login|security|one[- ]time)\s+code\b|\bpasscode\b/i.test(String(body ?? ''));
}

export function smsActionNeeded(lastInboundAt: string | null, lastOutboundAt: string | null): boolean {
  return !!lastInboundAt && (!lastOutboundAt || lastOutboundAt < lastInboundAt);
}

export function twilioMessageDate(message: TwilioMessage): string {
  const value = message.date_sent ?? message.date_created;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date(0).toISOString() : parsed.toISOString();
}

/** Follow provider pagination and deduplicate retries/overlapping pages by MessageSid. */
export async function collectTwilioPages(
  fetchPage: (page: number) => Promise<TwilioPage>,
  maxPages = 20,
): Promise<TwilioMessage[]> {
  const messages = new Map<string, TwilioMessage>();
  for (let page = 0; page < maxPages; page += 1) {
    const result = await fetchPage(page);
    const rows = result.messages ?? [];
    for (const message of rows) {
      if (/^SM[0-9a-f]{32}$/i.test(message.sid) && !messages.has(message.sid)) messages.set(message.sid, message);
    }
    if (!result.next_page_uri || rows.length === 0) break;
  }
  return [...messages.values()];
}

function deliveryFields(message: TwilioMessage) {
  return {
    delivery_status: String(message.status ?? '').toLowerCase() || null,
    failure_reason: message.error_code ? `twilio_${message.error_code}` : null,
    updated_at: twilioMessageDate({ ...message, date_sent: message.date_updated ?? message.date_sent }),
  };
}

/**
 * Updates an existing guarded-send row first. Only non-sensitive, previously
 * unlogged support-line messages are imported; OTPs are never copied into the
 * admin inbox. No consent is inferred from a historical provider record.
 */
export async function reconcileOutboundMessage(
  db: any,
  message: TwilioMessage,
): Promise<'updated' | 'updated_legacy' | 'imported' | 'duplicate' | 'skipped_sensitive'> {
  const delivery = deliveryFields(message);
  const { data: existing, error: lookupError } = await db
    .from('sms_message_log_v2')
    .select('id,template_variables')
    .eq('provider_message_sid', message.sid)
    .maybeSingle();
  if (lookupError) throw new Error('SMS delivery lookup failed');
  if (existing) {
    const variables = existing.template_variables && typeof existing.template_variables === 'object' ? existing.template_variables : {};
    const backfill = !isSensitiveSmsBody(message.body) && typeof variables.body !== 'string'
      ? { template_variables: { ...variables, body: String(message.body ?? '').slice(0, 1600) } }
      : {};
    const { error } = await db.from('sms_message_log_v2').update({ ...delivery, ...backfill }).eq('id', existing.id);
    if (error) throw new Error('SMS delivery update failed');
    return 'updated';
  }

  const { data: legacy, error: legacyLookupError } = await db
    .from('sms_send_log')
    .select('id')
    .eq('twilio_message_sid', message.sid)
    .maybeSingle();
  if (legacyLookupError) throw new Error('Legacy SMS delivery lookup failed');
  if (legacy) {
    const status = message.status === 'undelivered' || message.status === 'failed' ? 'delivery_failed' : message.status;
    const { error } = await db.from('sms_send_log').update({
      status,
      error_message: message.error_code ? `twilio_${message.error_code}` : null,
    }).eq('id', legacy.id);
    if (error) throw new Error('Legacy SMS delivery update failed');
    return 'updated_legacy';
  }

  if (isSensitiveSmsBody(message.body)) return 'skipped_sensitive';

  const { error } = await db.from('sms_message_log_v2').insert({
    user_id: null,
    recipient_phone_e164: message.to,
    message_category: 'customer_care',
    template_id: 'twilio_reconciled_support',
    template_version: 'v1',
    business_purpose: 'support_line_history_reconciliation',
    consent_basis: { source: 'twilio_read_only_reconciliation', consent_inferred: false },
    template_variables: { body: String(message.body ?? '').slice(0, 1600) },
    provider_message_sid: message.sid,
    send_status: 'sent',
    ...delivery,
    created_at: twilioMessageDate(message),
  });
  if (!error) return 'imported';
  if (error.code === '23505') return 'duplicate';
  throw new Error('SMS history import failed');
}
