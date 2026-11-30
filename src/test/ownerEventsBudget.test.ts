import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('atomically enforces minute, initial search plus two refreshes/day, 100-global/day budgets with private counters', async () => {
  const db = new PGlite();
  const uid = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
      CREATE FUNCTION pg_advisory_xact_lock(integer,integer) RETURNS void LANGUAGE sql AS $$ SELECT $$;`);
    await db.exec(readFileSync('supabase/functions/owner-university-events/budget.sql', 'utf8'));
    const claim = async () => (await db.query<{ result: { allowed: boolean } }>(`SELECT claim_owner_events_budget('${uid}') AS result`)).rows[0]?.result;
    expect(await claim()).toMatchObject({ allowed: true, remaining: 2 });
    expect(await claim()).toMatchObject({ allowed: false, reason: 'minute' });
    expect((await db.query('SELECT count(*)::int AS n FROM owner_event_usage')).rows).toEqual([{ n: 1 }]);
    await db.exec(`TRUNCATE owner_event_usage; INSERT INTO owner_event_usage(user_id,created_at) SELECT '${uid}', now()-interval '2 minutes' FROM generate_series(1,2);`);
    expect(await claim()).toMatchObject({ allowed: true, remaining: 0 });
    expect(await claim()).toMatchObject({ allowed: false, reason: 'daily', remaining: 0 });
    await db.exec(`TRUNCATE owner_event_usage; INSERT INTO owner_event_usage(user_id) SELECT gen_random_uuid() FROM generate_series(1,100);`);
    expect(await claim()).toMatchObject({ allowed: false, reason: 'global' });
    await db.exec('SET ROLE authenticated;');
    await expect(db.query('SELECT * FROM owner_event_usage')).rejects.toThrow(/permission denied/);
    await expect(claim()).rejects.toThrow(/permission denied/);
    await db.exec('RESET ROLE; SET ROLE anon;');
    await expect(claim()).rejects.toThrow(/permission denied/);
    await db.exec('RESET ROLE;');
    expect((await db.query("SELECT column_name FROM information_schema.columns WHERE table_name='owner_event_usage' ORDER BY ordinal_position")).rows).toEqual([{ column_name: 'id' }, { column_name: 'user_id' }, { column_name: 'created_at' }]);
  } finally { await db.close(); }
}, 30000);