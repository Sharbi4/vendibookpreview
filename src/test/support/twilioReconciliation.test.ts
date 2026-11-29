/* eslint-disable @typescript-eslint/no-explicit-any -- in-memory service-client double */
import { describe, expect, it } from 'vitest';
import { collectTwilioPages, isSensitiveSmsBody, reconcileOutboundMessage, smsActionNeeded, type TwilioMessage } from '../../../supabase/functions/_shared/twilioReconciliation';

const message: TwilioMessage = {
  sid: 'SM' + 'a'.repeat(32), from: '+18666906227', to: '+16025550000', body: 'Vendibook: Your support reply',
  direction: 'outbound-api', status: 'delivered', error_code: null,
  date_created: 'Sun, 29 Nov 2026 20:00:00 +0000', date_updated: 'Sun, 29 Nov 2026 20:00:05 +0000', date_sent: 'Sun, 29 Nov 2026 20:00:01 +0000',
};

function fakeDb() {
  const tables: Record<string, any[]> = { sms_message_log_v2: [], sms_send_log: [] };
  return {
    tables,
    from(table: string) {
      const rows = tables[table];
      let filters: Array<(row: any) => boolean> = [];
      let patch: Record<string, unknown> | null = null;
      let inserted: Record<string, unknown> | null = null;
      const q: any = {
        select: () => q,
        eq: (key: string, value: unknown) => { filters.push((row) => row[key] === value); return q; },
        update: (value: Record<string, unknown>) => { patch = value; return q; },
        insert: (value: Record<string, unknown>) => {
          inserted = value;
          if (rows.some((row) => row.provider_message_sid === value.provider_message_sid)) return Promise.resolve({ error: { code: '23505' } });
          rows.push({ id: crypto.randomUUID(), ...value });
          return Promise.resolve({ error: null });
        },
        maybeSingle: () => Promise.resolve({ data: rows.find((row) => filters.every((filter) => filter(row))) ?? null, error: null }),
        then: (resolve: (value: any) => void) => {
          if (patch) for (const row of rows.filter((row) => filters.every((filter) => filter(row)))) Object.assign(row, patch);
          resolve({ data: inserted, error: null });
        },
      };
      return q;
    },
  };
}

describe('Twilio read-only reconciliation', () => {
  it('requires action only when the newest inbound text has no later successful reply', () => {
    expect(smsActionNeeded('2026-11-29T20:00:00Z', null)).toBe(true);
    expect(smsActionNeeded('2026-11-29T20:00:00Z', '2026-11-29T20:01:00Z')).toBe(false);
    expect(smsActionNeeded(null, null)).toBe(false);
  });

  it('paginates and deduplicates overlapping provider pages by MessageSid', async () => {
    const pages = [message, { ...message, sid: 'SM' + 'b'.repeat(32) }];
    const rows = await collectTwilioPages(async (page) => page === 0
      ? { messages: [message], next_page_uri: '/next' }
      : { messages: [message, pages[1]], next_page_uri: null });
    expect(rows.map((row) => row.sid)).toEqual(pages.map((row) => row.sid));
  });

  it('updates the existing guarded-send record with the concrete provider outcome', async () => {
    const db = fakeDb();
    db.tables.sms_message_log_v2.push({ id: 'existing', provider_message_sid: message.sid, delivery_status: null });
    expect(await reconcileOutboundMessage(db, message)).toBe('updated');
    expect(db.tables.sms_message_log_v2[0].delivery_status).toBe('delivered');
    expect(db.tables.sms_message_log_v2[0].updated_at).toBe('2026-11-29T20:00:05.000Z');
  });

  it('imports an unlogged support reply without inferring consent', async () => {
    const db = fakeDb();
    expect(await reconcileOutboundMessage(db, message)).toBe('imported');
    expect(db.tables.sms_message_log_v2[0]).toMatchObject({ provider_message_sid: message.sid, delivery_status: 'delivered', consent_basis: { consent_inferred: false } });
  });

  it('never copies verification codes into support history', async () => {
    const db = fakeDb();
    const otp = { ...message, sid: 'SM' + 'c'.repeat(32), body: 'Your Vendibook verification code is 123456.' };
    expect(isSensitiveSmsBody(otp.body)).toBe(true);
    expect(await reconcileOutboundMessage(db, otp)).toBe('skipped_sensitive');
    expect(db.tables.sms_message_log_v2).toHaveLength(0);
  });
});
