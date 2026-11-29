import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createClosureHandler } from '../../../supabase/functions/account-closure/handler';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { validateClosureInput, sameAccountEmail, closureProofUsable } from '../../../supabase/functions/account-closure/validation';
describe('verified account closure', () => {
  const input = { action: 'start', email: 'member@example.com', reason: 'Other', comments: 'My feedback', channel: 'email' };
  it('requires a closure reason and retains comments', () => {
    expect(validateClosureInput(input)).toMatchObject({ reason: 'Other', comments: 'My feedback' });
    expect(() => validateClosureInput({ ...input, reason: '' })).toThrow('Choose a reason');
  });
  it('requires the registered account email', () => {
    expect(sameAccountEmail(' MEMBER@example.com ', 'member@example.com')).toBe(true);
    expect(sameAccountEmail('other@example.com', 'member@example.com')).toBe(false);
  });
  it('accepts email or text verification only', () => {
    expect(validateClosureInput({ ...input, channel: 'sms' })).toMatchObject({ channel: 'sms' });
    expect(() => validateClosureInput({ ...input, channel: 'none' })).toThrow();
  });
  it('requires a verification code before confirmation', () => {
    expect(() => validateClosureInput({ action: 'confirm', email: input.email, code: '' })).toThrow();
    expect(validateClosureInput({ action: 'confirm', email: input.email, code: '123456' })).toMatchObject({ action: 'confirm' });
  });
  it('rejects missing, expired or consumed proof', () => {
    const proof = { verified_at: '2026-11-29T23:22:00Z', expires_at: '2026-11-29T23:32:00Z', consumed_at: null };
    const now = Date.parse('2026-11-29T23:23:00Z');
    expect(closureProofUsable(proof, now)).toBe(true);
    expect(closureProofUsable({ ...proof, verified_at: null }, now)).toBe(false);
    expect(closureProofUsable(proof, Date.parse('2026-11-29T23:32:00Z'))).toBe(false);
    expect(closureProofUsable({ ...proof, consumed_at: proof.verified_at }, now)).toBe(false);
  });
});

describe('closure endpoint with fixture-only delivery and closure', () => {
  function fixture(options: { authenticated?: boolean; phone?: boolean; wrongCode?: boolean; mismatchedUser?: boolean; blocked?: boolean; ticketFails?: boolean; receiptFails?: boolean } = {}) {
    const saved: string[] = [];
    const sendEmail = vi.fn(async () => ({ data: { sent: true }, error: null }));
    const sendSms = vi.fn(async () => ({ ok: true }));
    const close = vi.fn(async () => {
      saved.push('close');
      return { data: options.blocked ? { closed: false, message: 'Resolve your open rental.', href: '/dashboard/transactions' } : { closed: true }, error: null };
    });
    const request = { request_id: 'fixture-request', email: 'member@example.com', reason: 'Other', comments: 'Feedback', channel: options.phone ? 'sms' : 'email' };
    function query(table: string) {
      const chain = {
        select: () => chain, eq: () => chain, not: () => chain, limit: () => chain, is: () => chain,
        insert: async () => { saved.push('feedback'); return { error: options.ticketFails ? { message: 'unavailable' } : null }; },
        update: () => { saved.push(table === 'account_closure_requests' ? 'proof' : 'ticket-update'); return chain; },
        maybeSingle: async () => ({ data: table === 'sms_preferences' ? (options.phone ? { phone_e164: '+15555550123' } : null) : { request_id: request.request_id }, error: null }),
      };
      return chain;
    }
    const userClient = {
      auth: { getUser: async () => ({ data: { user: options.authenticated === false ? null : { id: 'fixture-user', email: 'member@example.com' } }, error: null }) }, rpc: close,
    } as unknown as SupabaseClient;
    const admin = {
      from: query,
      rpc: async (name: string) => { saved.push(name); return { data: name === 'start_account_closure_request' ? 'fixture-request' : request, error: null }; },
      auth: { admin: { generateLink: async () => ({ data: { properties: { email_otp: '123456' }, user: { id: 'fixture-user' } }, error: null }) } },
    } as unknown as SupabaseClient;
    if (options.receiptFails) sendEmail.mockImplementation(async () => { throw new Error('Receipt unavailable'); });
    const verifyCode = vi.fn(async () => ({ data: { user: options.wrongCode ? null : { id: options.mismatchedUser ? 'other-user' : 'fixture-user' } }, error: options.wrongCode ? new Error('invalid') : null }));
    const handler = createClosureHandler({ userClient: () => userClient, admin, verifyCode, sendEmail, sendSms, cors: { 'Access-Control-Allow-Origin': '*' } });
    const call = (body: unknown, auth = true) => handler(new Request('https://app.example/account-closure', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: 'Bearer fixture' } : {}) }, body: JSON.stringify(body) }));
    return { call, saved, close, sendEmail, sendSms, verifyCode };
  }
  const start = { action: 'start', email: 'member@example.com', reason: 'Other', comments: 'Feedback', channel: 'email' };
  const confirm = { action: 'confirm', email: 'member@example.com', code: '123456' };
  it('rejects signed-out closure without delivery or closing', async () => {
    const f = fixture(); expect((await f.call(start, false)).status).toBe(401); expect(f.sendEmail).not.toHaveBeenCalled(); expect(f.close).not.toHaveBeenCalled();
  });
  it('rejects another account email', async () => {
    const f = fixture(); expect((await f.call({ ...start, email: 'other@example.com' })).status).toBe(400); expect(f.sendEmail).not.toHaveBeenCalled();
  });
  it('persists feedback before sending, without closing on start', async () => {
    const f = fixture(); expect((await f.call(start)).status).toBe(200); expect(f.saved).toContain('feedback'); expect(f.sendEmail).toHaveBeenCalledTimes(2); expect(f.close).not.toHaveBeenCalled();
  });
  it('never sends when private feedback persistence fails', async () => {
    const f = fixture({ ticketFails: true }); expect((await f.call(start)).status).toBe(503); expect(f.sendEmail).not.toHaveBeenCalled();
  });
  it('uses guarded text only for a verified opted-in number', async () => {
    const f = fixture({ phone: true }); expect((await f.call({ ...start, channel: 'sms' })).status).toBe(200); expect(f.sendSms).toHaveBeenCalledWith(expect.objectContaining({ category: 'verification', userId: 'fixture-user', recipientPhone: '+15555550123' }));
    const unavailable = fixture(); expect((await unavailable.call({ ...start, channel: 'sms' })).status).toBe(400); expect(unavailable.sendSms).not.toHaveBeenCalled();
  });
  it('rejects wrong codes without proof or closure', async () => {
    const f = fixture({ wrongCode: true }); expect((await f.call(confirm)).status).toBe(400); expect(f.saved).not.toContain('proof'); expect(f.close).not.toHaveBeenCalled();
  });
  it('rejects a code belonging to a different member', async () => {
    const f = fixture({ mismatchedUser: true }); expect((await f.call(confirm)).status).toBe(400); expect(f.close).not.toHaveBeenCalled();
  });
  it.each([false, true])('automatically closes after verified ownership (text=%s)', async phone => {
    const f = fixture({ phone }); const result = await f.call(confirm); expect(await result.json()).toMatchObject({ closed: true, confirmationSent: true }); expect(f.saved.indexOf('proof')).toBeLessThan(f.saved.indexOf('close')); expect(f.close).toHaveBeenCalledWith('close_my_account', { confirmation: 'CLOSE' });
  });
  it('preserves transaction/billing blockers and does not send a closure receipt', async () => {
    const f = fixture({ blocked: true }); const response = await f.call(confirm); expect(response.status).toBe(409); expect(await response.json()).toMatchObject({ closed: false, href: '/dashboard/transactions' }); expect(f.sendEmail).not.toHaveBeenCalled();
  });
  it('reports committed closure even if its receipt fails', async () => {
    const f = fixture({ receiptFails: true }); expect(await (await f.call(confirm)).json()).toEqual({ closed: true, confirmationSent: false });
  });
});

it('enforces fresh ownership proof, single-use closure and blockers inside the actual database migration', async () => {
  const db = new PGlite();
  const member = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  try {
    await db.exec(`CREATE ROLE authenticated; CREATE ROLE anon; CREATE ROLE service_role BYPASSRLS;
      CREATE SCHEMA auth;
      CREATE TABLE auth.users(id uuid PRIMARY KEY,email text);
      INSERT INTO auth.users VALUES('${member}','member@example.com');
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('test.user_id')::uuid $$;
      CREATE FUNCTION public.close_my_account(confirmation text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER AS $$ BEGIN
        IF current_setting('test.blocked',true)='true' THEN RETURN '{"closed":false,"message":"Open transactions"}'::jsonb; END IF;
        RETURN '{"closed":true}'::jsonb;
      END $$;
      GRANT EXECUTE ON FUNCTION public.close_my_account(text) TO authenticated;
      SET test.user_id='${member}';`);
    await db.exec(readFileSync('drizzle/migrations/0050_verified_account_closure.sql', 'utf8'));
    await db.exec(readFileSync('drizzle/migrations/0051_restrict_closure_proof_access.sql', 'utf8'));
    const permissions = await db.query<{ bypass: boolean; proof: boolean }>(`SELECT has_function_privilege('authenticated','public.close_my_account_unverified_internal(text)','execute') AS bypass,has_table_privilege('authenticated','public.account_closure_requests','select') AS proof`);
    expect(permissions.rows[0]).toEqual({ bypass: false, proof: false });
    await expect(db.query(`SELECT public.close_my_account('CLOSE')`)).rejects.toThrow('Verify your account');
    await db.query(`SELECT public.start_account_closure_request('${member}','member@example.com',null,'email','Other','Feedback')`);
    await expect(db.query(`SELECT public.start_account_closure_request('${member}','member@example.com',null,'email','Other','Feedback')`)).rejects.toThrow('one minute');
    await expect(db.query(`SELECT public.close_my_account('CLOSE')`)).rejects.toThrow('Verify your account');
    await db.exec(`UPDATE public.account_closure_requests SET verified_at=now(),email='other@example.com'`);
    await expect(db.query(`SELECT public.close_my_account('CLOSE')`)).rejects.toThrow('Verify your account');
    await db.exec(`UPDATE public.account_closure_requests SET email='member@example.com',expires_at=now()-interval '1 second'`);
    await expect(db.query(`SELECT public.close_my_account('CLOSE')`)).rejects.toThrow('Verify your account');
    await db.exec(`UPDATE public.account_closure_requests SET expires_at=now()+interval '10 minutes'; SET test.blocked='true'`);
    const blocked = await db.query<{ result: { closed: boolean } }>(`SELECT public.close_my_account('CLOSE') AS result`);
    expect(blocked.rows[0].result.closed).toBe(false);
    expect((await db.query<{ consumed_at: string | null }>('SELECT consumed_at FROM account_closure_requests')).rows[0].consumed_at).toBeNull();
    await db.exec(`SET test.blocked='false'`);
    const closed = await db.query<{ result: { closed: boolean } }>(`SELECT public.close_my_account('CLOSE') AS result`);
    expect(closed.rows[0].result.closed).toBe(true);
    await expect(db.query(`SELECT public.close_my_account('CLOSE')`)).rejects.toThrow('Verify your account');
  } finally { await db.close(); }
}, 30000);