// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import { ingestSupportEmail, isInternalNoticeSender, supportReplyTo, supportRoute, verifyResendSignature } from '../../../supabase/functions/_shared/supportInbox';
vi.stubGlobal('crypto', webcrypto);
const relay = 'relay-11111111-1111-4111-8111-111111111111@updates.vendibook.com';
const email = { id: '22222222-2222-4222-8222-222222222222', from: 'Buyer <buyer@example.test>', to: ['support@updates.vendibook.com'], subject: 'Cancellation request [VB-existing-inquiry]', text: 'Please cancel my booking. Private correspondence.', created_at: '2026-11-29T19:07:00Z' };
function fakeDb(failSave = false) {
  const tickets = new Map<string, any>(), notices = new Map<string, any>();
  const db = {
    rpc: vi.fn(() => { throw new Error('No relay or booking RPC allowed'); }),
    from: vi.fn((table: string): any => {
      if (table === 'support_tickets') return {
        insert: async (row: any) => {
          if (failSave) return { error: { code: '42501' } };
          if (tickets.has(row.id)) return { error: { code: '23505' } };
          tickets.set(row.id, row); return { error: null };
        },
        select: () => ({ eq: (_key: string, id: string) => ({ maybeSingle: async () => ({ data: tickets.get(id), error: null }) }) }),
      };
      if (table === 'user_roles') return { select: () => ({ eq: async () => ({ data: [{ user_id: 'admin-only' }], error: null }) }) };
      if (table === 'notifications') return { upsert: async (row: any) => { if (!notices.has(row.id)) notices.set(row.id, row); return { error: null }; } };
      throw new Error(`Unexpected table ${table}`);
    }),
  };
  return { db, tickets, notices };
}
describe('private support routing', () => {
  it('routes the exact new support mailbox to support', () => expect(supportRoute(['support@updates.vendibook.com'])).toBe('support'));
  it('preserves inquiry-specific relay routing', () => expect(supportRoute([relay])).toBe('relay'));
  it('keeps copied support correspondence out of relay', () => expect(supportRoute([relay], ['Support <SUPPORT@UPDATES.VENDIBOOK.COM>'])).toBe('support'));
  it('does not treat catch-all or unrelated corporate mail as support', () => {
    for (const address of ['anything@updates.vendibook.com', 'legal@vendibook.com', 'privacy@vendibook.com', 'support@updates.vendibook.com.attacker.test']) expect(supportRoute([address])).toBe('ignore');
  });
  it('never turns Vendibook\'s own notices into support tickets', async () => {
    for (const from of ['Vendibook Marketplace <noreply@vendibook.com>', 'Vendibook Concierge <hello@updates.vendibook.com>', 'support@updates.vendibook.com']) {
      expect(isInternalNoticeSender(from)).toBe(true);
      const { db, tickets, notices } = fakeDb();
      expect(await ingestSupportEmail(db, { ...email, from })).toEqual({ ignored: true, reason: 'internal_notice' });
      expect(tickets.size).toBe(0); expect(notices.size).toBe(0);
    }
  });
  it('still accepts customers and staff mailboxes as support senders', () => {
    for (const from of ['buyer@example.test', 'owner@vendibook.com', 'noreply@vendibook.com.attacker.test', 'hello@gmail.com']) expect(isInternalNoticeSender(from)).toBe(false);
  });
  it('uses the new default Reply-To', () => expect(supportReplyTo()).toBe('support@updates.vendibook.com'));
  it('maps the retired support Reply-To', () => expect(supportReplyTo('support@vendibook.com')).toBe('support@updates.vendibook.com'));
  it('preserves private reply keys and corporate Reply-To', () => {
    expect(supportReplyTo(relay)).toBe(relay); expect(supportReplyTo('legal@vendibook.com')).toBe('legal@vendibook.com');
  });
  it('saves cancellation correspondence privately without canceling or relaying', async () => {
    const f = fakeDb(); await ingestSupportEmail(f.db, email);
    expect([...f.tickets.values()][0]).toMatchObject({ user_id: null, source: 'email', request_id: `resend:${email.id}`, category: 'cancellation_request', status: 'new', description: email.text, reply_email: 'buyer@example.test' });
    expect([...f.notices.values()].map(n => n.user_id)).toEqual(['admin-only']); expect(f.db.rpc).not.toHaveBeenCalled();
  });
  it('deduplicates concurrent deliveries by the received email id', async () => {
    const f = fakeDb(); await Promise.all([ingestSupportEmail(f.db, email), ingestSupportEmail(f.db, email)]);
    expect(f.tickets.size).toBe(1); expect(f.notices.size).toBe(1);
  });
  it('does not save relay-only mail into support or forward it', async () => {
    const f = fakeDb(); await ingestSupportEmail(f.db, { ...email, to: [relay] }); expect(f.db.from).not.toHaveBeenCalled(); expect(f.db.rpc).not.toHaveBeenCalled();
  });
  it('never notifies or claims success after persistence fails', async () => {
    const f = fakeDb(true); await expect(ingestSupportEmail(f.db, email)).rejects.toThrow('persistence failed'); expect(f.notices.size).toBe(0);
  });
});
describe('authenticated Resend webhook', () => {
  const secret = 'whsec_' + Buffer.from('fixture-only-signing-secret').toString('base64');
  const timestamp = '1795979220', now = Number(timestamp) * 1000, id = 'fixture-event';
  const body = JSON.stringify({ type: 'email.received', data: { email_id: email.id, to: email.to } });
  async function signature() {
    const key = await webcrypto.subtle.importKey('raw', Buffer.from('fixture-only-signing-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return 'v1,' + Buffer.from(await webcrypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${timestamp}.${body}`))).toString('base64');
  }
  it('accepts a correctly signed receiving event', async () => expect(await verifyResendSignature(secret, id, timestamp, body, await signature(), now)).toBe(true));
  it('rejects modified event payloads', async () => expect(await verifyResendSignature(secret, id, timestamp, body + ' ', await signature(), now)).toBe(false));
  it('rejects expired signed events', async () => expect(await verifyResendSignature(secret, id, timestamp, body, await signature(), now + 301000)).toBe(false));
  it('rejects unsigned events', async () => expect(await verifyResendSignature(secret, id, timestamp, body, '', now)).toBe(false));
});
afterEach(() => vi.clearAllMocks());