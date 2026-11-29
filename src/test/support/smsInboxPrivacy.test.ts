// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('keeps SMS content and thread state admin-private', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      CREATE ROLE authenticated; CREATE ROLE anon; CREATE ROLE service_role; CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('test.user_id')::uuid $$;
      CREATE FUNCTION public.is_admin(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT $1='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid $$;
      CREATE FUNCTION public.account_access_active() RETURNS boolean LANGUAGE sql AS $$ SELECT current_setting('test.active')='true' $$;
      CREATE TABLE public.sms_message_log_v2(id int, user_id uuid);
      CREATE TABLE public.sms_send_log(id int, user_id uuid);
      GRANT SELECT ON public.sms_message_log_v2 TO authenticated;
      GRANT SELECT ON public.sms_send_log TO authenticated;
      ALTER TABLE public.sms_message_log_v2 ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.sms_send_log ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Users read own sms messages" ON public.sms_message_log_v2 FOR SELECT TO authenticated USING (auth.uid()=user_id);
      CREATE POLICY "Users view own sms log" ON public.sms_send_log FOR SELECT TO authenticated USING (auth.uid()=user_id);
      CREATE POLICY "Admins read all sms messages" ON public.sms_message_log_v2 FOR SELECT TO authenticated USING (is_admin(auth.uid()));
      CREATE POLICY "Admins view all sms log" ON public.sms_send_log FOR SELECT TO authenticated USING (is_admin(auth.uid()));
      INSERT INTO public.sms_message_log_v2 VALUES (1,'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
      INSERT INTO public.sms_send_log VALUES (2,'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb');
    `);
    const migration = readFileSync('drizzle/migrations/0047_secure_sms_inbox_reconciliation.sql', 'utf8');
    await db.exec(migration.split('CREATE INDEX IF NOT EXISTS')[0]);
    await db.exec(`INSERT INTO public.sms_thread_states(phone_e164) VALUES ('+16025550000');
      SET ROLE authenticated; SET test.active='true'; SET test.user_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';`);

    expect((await db.query('SELECT id FROM sms_message_log_v2')).rows).toEqual([]);
    expect((await db.query('SELECT id FROM sms_send_log')).rows).toEqual([]);
    expect((await db.query('SELECT phone_e164 FROM sms_thread_states')).rows).toEqual([]);

    await db.exec(`SET test.user_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';`);
    expect((await db.query('SELECT id FROM sms_message_log_v2')).rows).toEqual([{ id: 1 }]);
    expect((await db.query('SELECT id FROM sms_send_log')).rows).toEqual([{ id: 2 }]);
    expect((await db.query('SELECT phone_e164 FROM sms_thread_states')).rows).toEqual([{ phone_e164: '+16025550000' }]);

    await db.exec(`SET test.active='false';`);
    expect((await db.query('SELECT phone_e164 FROM sms_thread_states')).rows).toEqual([]);
  } finally {
    await db.close();
  }
}, 30000);
