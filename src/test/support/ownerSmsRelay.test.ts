/* eslint-disable @typescript-eslint/no-explicit-any -- private in-memory database double */
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ send: vi.fn(), limit: vi.fn(), support: vi.fn() }));
vi.mock('../../../supabase/functions/_shared/smsGuard.ts', () => ({ sendGuardedSms: mocks.send }));
vi.mock('../../../supabase/functions/_shared/rateLimit.ts', () => ({ checkRateLimit: mocks.limit }));
vi.mock('../../../supabase/functions/_shared/supportTexts.ts', () => ({ routeSupportText: mocks.support }));

import {
  newRelayReference,
  notifyOwnerRelay,
  parseOwnerReply,
  processOwnerRelayCommand,
} from '../../../supabase/functions/_shared/ownerSmsRelay';
import { processInboundText } from '../../../supabase/functions/_shared/inboundText';

type Row = Record<string, any>;
const OWNER = '+15205551113';
const CUSTOMER = '+16025551234';
const NOW = new Date('2026-11-29T22:00:00.000Z');
const active = { id: 'default', owner_phone_e164: OWNER, owner_number_verified: true, enabled: true };

function fakeDb(tables: Record<string, Row[]>) {
  return {
    from(table: string) {
      const rows = (tables[table] ??= []);
      const filters: Array<(row: Row) => boolean> = [];
      let mode: 'select' | 'insert' | 'update' = 'select';
      let pending: Row[] = [];
      let patch: Row = {};
      const execute = () => {
        if (mode === 'insert') {
          for (const row of pending) {
            const duplicate = table === 'sms_owner_relay_conversations'
              ? rows.some((r) => r.reference === row.reference || r.inbound_message_sid === row.inbound_message_sid)
              : table === 'sms_owner_relay_events' && row.provider_message_sid
                ? rows.some((r) => r.provider_message_sid === row.provider_message_sid)
                : false;
            if (duplicate) return { data: null, error: { code: '23505', message: 'duplicate' } };
          }
          rows.push(...pending.map((row) => ({ id: crypto.randomUUID(), created_at: NOW.toISOString(), ...row })));
          return { data: pending, error: null };
        }
        const matched = rows.filter((row) => filters.every((filter) => filter(row)));
        if (mode === 'update') matched.forEach((row) => Object.assign(row, patch));
        return { data: matched, error: null };
      };
      const q: any = {
        select: () => q,
        eq: (key: string, value: unknown) => { filters.push((row) => row[key] === value); return q; },
        is: (key: string, value: unknown) => { filters.push((row) => row[key] === value); return q; },
        limit: () => q,
        order: () => q,
        not: (key: string, _operation: string, value: unknown) => { filters.push((row) => row[key] !== value); return q; },
        insert: (value: Row | Row[]) => { mode = 'insert'; pending = Array.isArray(value) ? value : [value]; return q; },
        update: (value: Row) => { mode = 'update'; patch = value; return q; },
        upsert: (value: Row) => {
          const existing = rows.find((row) => row.phone_e164 === value.phone_e164);
          if (existing) Object.assign(existing, value); else rows.push(value);
          return Promise.resolve({ data: value, error: null });
        },
        maybeSingle: () => { const result = execute(); return Promise.resolve({ data: result.data?.[0] ?? null, error: result.error }); },
        single: () => { const result = execute(); return Promise.resolve({ data: result.data?.[0] ?? null, error: result.error }); },
        then: (resolve: (value: any) => void) => resolve(execute()),
      };
      return q;
    },
  } as any;
}

function setup(config: Row | null = active) {
  const tables: Record<string, Row[]> = {
    sms_owner_relay_config: config ? [config] : [],
    sms_owner_relay_conversations: [],
    sms_owner_relay_events: [],
    sms_thread_states: [],
    support_tickets: [],
    sms_inbound_messages: [],
    sms_preferences: [],
    sms_suppressions: [],
    sms_consent_events: [],
  };
  return { db: fakeDb(tables), tables };
}

beforeEach(() => {
  mocks.send.mockReset().mockResolvedValue({ ok: true, providerMessageSid: 'SM-outbound', logId: 'log-1' });
  mocks.limit.mockReset().mockResolvedValue(true);
  mocks.support.mockReset().mockResolvedValue(null);
});

describe('owner SMS relay fixtures', () => {
  it('requires the exact REPLY <reference> <message> syntax', () => {
    expect(parseOwnerReply('REPLY ABCD2345 Please check the listing.')).toEqual({ reference: 'ABCD2345', message: 'Please check the listing.' });
    expect(parseOwnerReply('Please check the listing.')).toBeNull();
    expect(parseOwnerReply('REPLY ABCD2345')).toBeNull();
    expect(parseOwnerReply('REPLY LATEST Please check')).toBeNull();
    expect(newRelayReference()).toMatch(/^[A-Z2-9]{8}$/);
  });

  it('does not alert while the owner is unverified or disabled', async () => {
    const t = setup({ ...active, owner_number_verified: false });
    expect(await notifyOwnerRelay(t.db, { from: CUSTOMER, display: 'customer', body: 'Question', inboundId: 'in-1', messageSid: 'SM1' }, NOW)).toEqual({ sent: false, reason: 'disabled' });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('alerts the verified owner with a unique reference expiring in 24 hours', async () => {
    const t = setup();
    const result = await notifyOwnerRelay(t.db, { from: CUSTOMER, display: '(602) 555-1234', body: 'Is this available?', inboundId: 'in-1', messageSid: 'SM1', ticketId: 'ticket-1' }, NOW);
    expect(result).toMatchObject({ sent: true, reason: 'sent' });
    const conversation = t.tables.sms_owner_relay_conversations[0];
    expect(conversation).toMatchObject({ customer_phone_e164: CUSTOMER, inbound_message_sid: 'SM1', support_ticket_id: 'ticket-1' });
    expect(new Date(conversation.expires_at).getTime() - NOW.getTime()).toBe(24 * 3_600_000);
    expect(mocks.send.mock.calls[0][0]).toMatchObject({ recipientPhone: OWNER, category: 'customer_care', templateId: 'owner_sms_relay_alert' });
    expect(mocks.send.mock.calls[0][0].body).toContain(`REPLY ${conversation.reference}`);
  });

  it('never alerts verification codes and deduplicates by MessageSid', async () => {
    const t = setup();
    expect(await notifyOwnerRelay(t.db, { from: CUSTOMER, display: 'customer', body: 'Your verification code is 123456', inboundId: 'in-1', messageSid: 'SM1' }, NOW)).toMatchObject({ sent: false, reason: 'sensitive_message' });
    expect(mocks.send).not.toHaveBeenCalled();
    await notifyOwnerRelay(t.db, { from: CUSTOMER, display: 'customer', body: 'Question', inboundId: 'in-2', messageSid: 'SM2' }, NOW);
    await notifyOwnerRelay(t.db, { from: CUSTOMER, display: 'customer', body: 'Question', inboundId: 'in-2', messageSid: 'SM2' }, NOW);
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(t.tables.sms_owner_relay_conversations).toHaveLength(1);
  });

  it('routes an owner reply to the exact referenced customer, never the latest thread', async () => {
    const t = setup();
    t.tables.sms_owner_relay_conversations.push(
      { id: 'old', reference: 'ABCD2345', customer_phone_e164: CUSTOMER, support_ticket_id: null, inbound_message_sid: 'SM-old', expires_at: '2026-11-30T22:00:00.000Z' },
      { id: 'latest', reference: 'WXYZ6789', customer_phone_e164: '+16025559999', support_ticket_id: null, inbound_message_sid: 'SM-new', expires_at: '2026-11-30T22:00:00.000Z' },
    );
    expect(await processOwnerRelayCommand(t.db, { from: OWNER, body: 'REPLY ABCD2345 Yes, it is available.', messageSid: 'SM-owner-1' }, NOW)).toEqual({ handled: true, status: 'sent' });
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send.mock.calls[0][0]).toMatchObject({ recipientPhone: CUSTOMER, category: 'customer_care', templateId: 'support_reply_freeform' });
    expect(mocks.send.mock.calls[0][0]).not.toHaveProperty('allowCallbackRequestBasis');
    expect(mocks.send.mock.calls[0][0].body).toContain('Yes, it is available.');
    expect(t.tables.sms_owner_relay_events[0]).toMatchObject({ provider_message_sid: 'SM-owner-1', status: 'sent' });
  });

  it.each([
    ['unknown_reference', 'REPLY ABCD2345 Hello', '2026-11-30T22:00:00.000Z'],
    ['expired_reference', 'REPLY ABCD2345 Hello', '2026-11-29T21:59:59.000Z'],
  ])('rejects %s without a customer send', async (status, body, expiresAt) => {
    const t = setup();
    if (status === 'expired_reference') t.tables.sms_owner_relay_conversations.push({ id: 'one', reference: 'ABCD2345', customer_phone_e164: CUSTOMER, expires_at: expiresAt });
    expect(await processOwnerRelayCommand(t.db, { from: OWNER, body, messageSid: `SM-${status}` }, NOW)).toEqual({ handled: true, status });
    expect(mocks.send).toHaveBeenCalledTimes(1);
    expect(mocks.send.mock.calls[0][0]).toMatchObject({ recipientPhone: OWNER, templateId: 'owner_sms_relay_error' });
  });

  it('rejects an ambiguous reference', async () => {
    const t = setup();
    t.tables.sms_owner_relay_conversations.push(
      { id: 'one', reference: 'ABCD2345', customer_phone_e164: CUSTOMER, expires_at: '2026-11-30T22:00:00.000Z' },
      { id: 'two', reference: 'ABCD2345', customer_phone_e164: '+16025559999', expires_at: '2026-11-30T22:00:00.000Z' },
    );
    expect(await processOwnerRelayCommand(t.db, { from: OWNER, body: 'REPLY ABCD2345 Hello', messageSid: 'SM-ambiguous' }, NOW)).toEqual({ handled: true, status: 'ambiguous_reference' });
    expect(mocks.send.mock.calls[0][0].recipientPhone).toBe(OWNER);
  });

  it('blocks opt-out commands, verification codes and nested relay commands as customer replies', async () => {
    for (const [index, reply] of ['STOP', 'Your verification code is 123456', 'REPLY WXYZ6789 loop'].entries()) {
      const t = setup();
      t.tables.sms_owner_relay_conversations.push({ id: 'one', reference: 'ABCD2345', customer_phone_e164: CUSTOMER, expires_at: '2026-11-30T22:00:00.000Z' });
      expect(await processOwnerRelayCommand(t.db, { from: OWNER, body: `REPLY ABCD2345 ${reply}`, messageSid: `SM-block-${index}` }, NOW)).toEqual({ handled: true, status: 'blocked_content' });
      expect(mocks.send).toHaveBeenCalledTimes(1);
      expect(mocks.send.mock.calls[0][0].recipientPhone).toBe(OWNER);
      mocks.send.mockClear();
    }
  });

  it('rate limits commands and deduplicates owner MessageSids', async () => {
    const limited = setup();
    mocks.limit.mockResolvedValue(false);
    expect(await processOwnerRelayCommand(limited.db, { from: OWNER, body: 'REPLY ABCD2345 Hello', messageSid: 'SM-rate' }, NOW)).toEqual({ handled: true, status: 'rate_limited' });
    expect(mocks.send).not.toHaveBeenCalled();

    mocks.limit.mockResolvedValue(true);
    const duplicate = setup();
    duplicate.tables.sms_owner_relay_events.push({ event_type: 'owner_command', provider_message_sid: 'SM-dupe', status: 'sent' });
    expect(await processOwnerRelayCommand(duplicate.db, { from: OWNER, body: 'REPLY ABCD2345 Hello', messageSid: 'SM-dupe' }, NOW)).toEqual({ handled: true, status: 'duplicate' });
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('blocks owner commands recovered without signed-webhook permission', async () => {
    const t = setup();
    const result = await processInboundText(t.db, { From: OWNER, To: '+18666906227', Body: 'REPLY ABCD2345 Hello', MessageSid: 'SM-backstop' }, NOW);
    expect(result).toMatchObject({ processed: true, action: 'owner_relay_blocked', reply: null });
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.support).not.toHaveBeenCalled();
    expect(t.tables.sms_owner_relay_events[0]).toMatchObject({ status: 'blocked_signature_required' });
    expect(t.tables.sms_inbound_messages[0]).toMatchObject({ action_taken: 'owner_relay_blocked' });
  });

  it.each(['STOP', 'HELP'])('preserves %s handling for the owner number', async (keyword) => {
    const t = setup();
    const result = await processInboundText(t.db, { From: OWNER, To: '+18666906227', Body: keyword, MessageSid: `SM-${keyword}` }, NOW, { allowOwnerRelay: true });
    expect(result.action).toBe(keyword === 'STOP' ? 'opt_out' : 'help');
    expect(result.reply).toBeTruthy();
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.support).not.toHaveBeenCalled();
  });
});
