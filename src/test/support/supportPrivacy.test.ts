// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { it, expect } from 'vitest';
it('support emails remain admin-private while members retain their own tickets', async () => {
  const db = new PGlite();
  try {
    await db.exec(`CREATE ROLE authenticated; CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT current_setting('test.user_id')::uuid $$;
      CREATE FUNCTION public.is_admin(uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT $1='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid $$;
      CREATE FUNCTION public.account_access_active() RETURNS boolean LANGUAGE sql AS $$ SELECT current_setting('test.active')='true' $$;
      CREATE TABLE public.support_tickets(id int,user_id uuid,description text);
      GRANT SELECT ON public.support_tickets TO authenticated;
      ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;
      CREATE POLICY owner_admin ON public.support_tickets FOR SELECT TO authenticated USING (auth.uid()=user_id OR is_admin(auth.uid()));
      CREATE POLICY closed_account_access ON public.support_tickets FOR ALL TO authenticated USING (account_access_active());
      INSERT INTO public.support_tickets VALUES (1,NULL,'Private cancellation email'),(2,'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','Own ticket'),(3,'cccccccc-cccc-4ccc-8ccc-cccccccccccc','Other customer');`);
    await db.exec(readFileSync('drizzle/migrations/0045_private_support_access.sql', 'utf8'));
    await db.exec(`SET ROLE authenticated; SET test.active='true'; SET test.user_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';`);
    expect((await db.query('SELECT id FROM support_tickets ORDER BY id')).rows).toEqual([{ id: 2 }]);
    await db.exec(`SET test.user_id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';`);
    expect((await db.query('SELECT id FROM support_tickets ORDER BY id')).rows).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }]);
    await db.exec(`SET test.active='false';`);
    expect((await db.query('SELECT id FROM support_tickets')).rows).toEqual([]);
  } finally { await db.close(); }
}, 30000);