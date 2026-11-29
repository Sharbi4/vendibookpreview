import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit } from './rateLimit.ts';
import { classifyKeyword, normalizeNanpToE164 } from './smsConsent.ts';
import { sendGuardedSms } from './smsGuard.ts';
import { isSensitiveSmsBody } from './twilioReconciliation.ts';

export const OWNER_RELAY_REFERENCE_HOURS = 24;
const REFERENCE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface OwnerRelayConfig {
  owner_phone_e164: string;
  owner_number_verified: boolean;
  enabled: boolean;
  verification_code_hash?: string | null;
  verification_expires_at?: string | null;
  verification_attempts?: number | null;
  verification_sent_at?: string | null;
}

export function relayIsActive(config: Pick<OwnerRelayConfig, 'owner_number_verified' | 'enabled'> | null | undefined): boolean {
  return Boolean(config?.owner_number_verified && config?.enabled);
}

export function parseOwnerReply(body: string): { reference: string; message: string } | null {
  const match = /^REPLY\s+([A-Z2-9]{8})\s+([\s\S]+)$/i.exec(body.trim());
  if (!match) return null;
  const message = match[2].trim();
  if (message.length < 2 || message.length > 600) return null;
  return { reference: match[1].toUpperCase(), message };
}

export function newRelayReference(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]).join('');
}

export async function getOwnerRelayConfig(db: SupabaseClient): Promise<OwnerRelayConfig | null> {
  const { data, error } = await db.from('sms_owner_relay_config').select('*').eq('id', 'default').maybeSingle();
  if (error) throw new Error(`owner relay configuration unavailable: ${error.message}`);
  return (data as OwnerRelayConfig | null) ?? null;
}

export async function recordRelayEvent(
  db: SupabaseClient,
  event: { reference?: string | null; eventType: string; providerMessageSid?: string | null; status: string; detail?: string | null; actorId?: string | null },
): Promise<{ ok: boolean; duplicate: boolean }> {
  const { error } = await db.from('sms_owner_relay_events').insert({
    reference: event.reference ?? null,
    event_type: event.eventType,
    provider_message_sid: event.providerMessageSid ?? null,
    status: event.status,
    detail: event.detail?.slice(0, 300) ?? null,
    actor_id: event.actorId ?? null,
  });
  if (!error) return { ok: true, duplicate: false };
  if (error.code === '23505') return { ok: false, duplicate: true };
  console.error('[ownerSmsRelay] audit write failed', error.message);
  return { ok: false, duplicate: false };
}

async function updateEvent(db: SupabaseClient, sid: string, status: string, detail?: string) {
  await db.from('sms_owner_relay_events').update({ status, detail: detail?.slice(0, 300) ?? null }).eq('provider_message_sid', sid);
}

async function notifyOwnerError(db: SupabaseClient, ownerPhone: string, sid: string, message: string) {
  await sendGuardedSms({
    recipientPhone: ownerPhone,
    category: 'customer_care',
    templateId: 'owner_sms_relay_error',
    businessPurpose: 'owner_sms_relay_error',
    body: `Vendibook owner relay: ${message}`.slice(0, 500),
    idempotencyKey: `owner-error-${sid}`.slice(0, 80),
  });
}

/** Sends a verified customer text to the verified owner with an exact, expiring reply reference. */
export async function notifyOwnerRelay(
  db: SupabaseClient,
  msg: { from: string; display: string; body: string; inboundId: string | null; messageSid?: string | null; ticketId?: string | null },
  now = new Date(),
): Promise<{ sent: boolean; reason: string; reference?: string }> {
  const config = await getOwnerRelayConfig(db);
  if (!config || !relayIsActive(config)) return { sent: false, reason: 'disabled' };
  const sid = msg.messageSid || msg.inboundId;
  if (!sid) return { sent: false, reason: 'missing_message_sid' };
  if (isSensitiveSmsBody(msg.body) || classifyKeyword(msg.body) !== 'other') {
    await recordRelayEvent(db, { eventType: 'owner_alert', providerMessageSid: sid, status: 'blocked_sensitive' });
    return { sent: false, reason: 'sensitive_message' };
  }
  if (!(await checkRateLimit('owner_sms_alert', config.owner_phone_e164, 30, 60))) {
    await recordRelayEvent(db, { eventType: 'owner_alert', providerMessageSid: sid, status: 'rate_limited' });
    return { sent: false, reason: 'rate_limited' };
  }

  const { data: existing } = await db.from('sms_owner_relay_conversations').select('reference').eq('inbound_message_sid', sid).maybeSingle();
  if (existing?.reference) return { sent: false, reason: 'duplicate', reference: existing.reference };

  let reference = '';
  let inserted = false;
  for (let attempt = 0; attempt < 4 && !inserted; attempt++) {
    reference = newRelayReference();
    const { error } = await db.from('sms_owner_relay_conversations').insert({
      reference,
      customer_phone_e164: msg.from,
      support_ticket_id: msg.ticketId ?? null,
      inbound_message_sid: sid,
      created_at: now.toISOString(),
      expires_at: new Date(now.getTime() + OWNER_RELAY_REFERENCE_HOURS * 3_600_000).toISOString(),
    });
    if (!error) inserted = true;
    else if (error.code === '23505') {
      const { data: duplicate } = await db.from('sms_owner_relay_conversations').select('reference').eq('inbound_message_sid', sid).maybeSingle();
      if (duplicate?.reference) return { sent: false, reason: 'duplicate', reference: duplicate.reference };
    } else return { sent: false, reason: 'reference_save_failed' };
  }
  if (!inserted) return { sent: false, reason: 'reference_save_failed' };

  const audit = await recordRelayEvent(db, { reference, eventType: 'owner_alert', providerMessageSid: sid, status: 'sending' });
  if (!audit.ok) return { sent: false, reason: audit.duplicate ? 'duplicate' : 'audit_failed', reference };
  const body = `Vendibook SMS ${reference}\n${msg.display}: ${msg.body || '(photo or attachment)'}\nReply: REPLY ${reference} <message>`.slice(0, 900);
  const result = await sendGuardedSms({
    recipientPhone: config.owner_phone_e164,
    category: 'customer_care',
    templateId: 'owner_sms_relay_alert',
    businessPurpose: 'owner_sms_relay_alert',
    templateVariables: { body },
    body,
    idempotencyKey: `owner-alert-${sid}`.slice(0, 80),
  });
  await updateEvent(db, sid, result.ok ? 'sent' : 'blocked', result.ok ? null : result.reason);
  return { sent: result.ok, reason: result.ok ? 'sent' : result.reason, reference };
}

/** Routes REPLY <reference> <message> only from the configured, verified owner number. */
export async function processOwnerRelayCommand(
  db: SupabaseClient,
  msg: { from: string; body: string; messageSid: string },
  now = new Date(),
): Promise<{ handled: true; status: string }> {
  const config = await getOwnerRelayConfig(db);
  if (!config || config.owner_phone_e164 !== msg.from || !relayIsActive(config)) {
    await recordRelayEvent(db, { eventType: 'owner_command', providerMessageSid: msg.messageSid, status: 'blocked_unverified' });
    return { handled: true, status: 'blocked_unverified' };
  }
  if (!(await checkRateLimit('owner_sms_command', msg.from, 10, 10))) {
    await recordRelayEvent(db, { eventType: 'owner_command', providerMessageSid: msg.messageSid, status: 'rate_limited' });
    return { handled: true, status: 'rate_limited' };
  }

  const audit = await recordRelayEvent(db, { eventType: 'owner_command', providerMessageSid: msg.messageSid, status: 'processing' });
  if (!audit.ok) return { handled: true, status: audit.duplicate ? 'duplicate' : 'audit_failed' };
  const reject = async (status: string, ownerMessage: string) => {
    await updateEvent(db, msg.messageSid, status);
    await notifyOwnerError(db, config.owner_phone_e164, msg.messageSid, ownerMessage);
    return { handled: true as const, status };
  };

  const parsed = parseOwnerReply(msg.body);
  if (!parsed) return reject('invalid_syntax', 'Use REPLY <reference> <message>. Nothing was sent.');
  if (classifyKeyword(parsed.message) !== 'other' || isSensitiveSmsBody(parsed.message) || /^REPLY\s/i.test(parsed.message)) {
    return reject('blocked_content', 'That reply contains restricted content. Nothing was sent.');
  }

  const { data: matches, error } = await db.from('sms_owner_relay_conversations')
    .select('id,reference,customer_phone_e164,support_ticket_id,expires_at')
    .eq('reference', parsed.reference).limit(2);
  if (error) return reject('lookup_failed', 'The conversation could not be checked. Nothing was sent.');
  if ((matches ?? []).length !== 1) return reject((matches ?? []).length > 1 ? 'ambiguous_reference' : 'unknown_reference', 'That reference is unknown or ambiguous. Nothing was sent.');
  const conversation = matches![0];
  if (new Date(conversation.expires_at).getTime() <= now.getTime()) return reject('expired_reference', 'That reference has expired. Reply in Admin → Texts instead.');

  const customer = normalizeNanpToE164(conversation.customer_phone_e164);
  if (!customer || customer === config.owner_phone_e164) return reject('loop_blocked', 'This reply cannot be routed. Nothing was sent.');
  const text = /^vendibook:/i.test(parsed.message) ? parsed.message : `Vendibook: ${parsed.message}`;
  const result = await sendGuardedSms({
    recipientPhone: customer,
    category: 'customer_care',
    templateId: 'support_reply_freeform',
    businessPurpose: `owner_sms_relay:${conversation.id}`,
    templateVariables: { body: text },
    body: /reply stop/i.test(text) ? text : `${text} Reply STOP to opt out.`,
    idempotencyKey: `owner-reply-${msg.messageSid}`.slice(0, 80),
  });
  if (!result.ok) return reject(`send_${result.reason}`, `The customer reply was not sent (${result.reason}).`);

  const repliedAt = now.toISOString();
  await db.from('sms_owner_relay_conversations').update({ last_reply_at: repliedAt }).eq('id', conversation.id);
  await db.from('sms_thread_states').upsert({
    phone_e164: customer,
    unread: false,
    action_needed: false,
    last_outbound_at: repliedAt,
    updated_at: repliedAt,
  }, { onConflict: 'phone_e164' });
  if (conversation.support_ticket_id) {
    await db.from('support_tickets').update({ status: 'in_progress', first_response_at: repliedAt })
      .eq('id', conversation.support_ticket_id).is('first_response_at', null);
  }
  await updateEvent(db, msg.messageSid, 'sent');
  return { handled: true, status: 'sent' };
}
