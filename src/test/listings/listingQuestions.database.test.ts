import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const HOST = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const BUYER = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const ADMIN = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const LISTING = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

describe('public listing questions', () => {
  let db: PGlite;
  const as = (uid: string | null) => db.exec(`SELECT set_config('test.uid', '${uid ?? ''}', false)`);
  const ask = (question: string, name = 'Maria Gonzalez', email = 'maria@example.com') =>
    db.query<{ id: string }>('SELECT ask_listing_question($1, $2, $3, $4) AS id', [LISTING, question, name, email]);

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
      CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
      CREATE FUNCTION public.is_admin(user_id uuid) RETURNS boolean LANGUAGE sql STABLE AS $$ SELECT user_id = '${ADMIN}'::uuid $$;
      CREATE TABLE listings (id uuid PRIMARY KEY, host_id uuid, title text, status text, deleted_at timestamptz);
      CREATE TABLE profiles (id uuid PRIMARY KEY, first_name text, last_name text, full_name text, email text);
      CREATE TABLE notifications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, type text, title text, message text, link text);
      INSERT INTO listings VALUES ('${LISTING}', '${HOST}', 'Taco truck', 'published', NULL);
      INSERT INTO profiles VALUES ('${HOST}', 'Sam', 'Seller', NULL, 'sam@example.com'), ('${BUYER}', 'Dana', 'Reyes', NULL, 'dana@example.com');`);
    await db.exec(readFileSync('drizzle/migrations/0069_fix_false_email_detection_in_messages.sql', 'utf8'));
    await db.exec(readFileSync('supabase/functions/listing-question-notify/schema.sql', 'utf8'));
    await db.exec(readFileSync('supabase/functions/listing-question-notify/moderation.sql', 'utf8'));
  }, 60000);
  afterAll(async () => { await db.close(); });

  it.each([
    'Can you call me at 602-555-0143 about the fryer?',
    'Text me, five five five 123 4567 area 602 is best',
    'Send photos to maria@example.com please and thanks',
    'More details at www.mytrucks.com if you want them',
    'Would you take Venmo for the deposit on this one?',
  ])('refuses contact details in a question: %s', async (text) => {
    await as(null);
    await expect(ask(text)).rejects.toThrow(/can't be posted in public questions/);
  });

  it('posts a clean guest question with first name and last initial only, and keeps the email private', async () => {
    await as(null);
    const { rows } = await ask('Does the generator come with the 2019 truck at 120,000 miles?');
    const shown = await db.query('SELECT asker_name, status FROM listing_questions WHERE id = $1', [rows[0].id]);
    expect(shown.rows).toEqual([{ asker_name: 'Maria G.', status: 'visible' }]);
    expect((await db.query('SELECT type, user_id FROM notifications')).rows).toEqual([{ type: 'listing_question', user_id: HOST }]);
    await db.exec('SET ROLE anon');
    await expect(db.query('SELECT * FROM listing_question_askers')).rejects.toThrow(/permission denied/);
    await db.exec('RESET ROLE');
  });

  it('lets only the seller answer, and refuses contact details in the answer', async () => {
    await as(BUYER);
    const { rows } = await ask('Is the hood system certified and up to date?');
    await expect(db.query('SELECT answer_listing_question($1, $2)', [rows[0].id, 'Yes it is.'])).rejects.toThrow(/Only the owner/);
    await as(HOST);
    await expect(db.query('SELECT answer_listing_question($1, $2)', [rows[0].id, 'Yes, call (602) 555-0143.'])).rejects.toThrow(/can't be posted/);
    await db.query('SELECT answer_listing_question($1, $2)', [rows[0].id, 'Yes, inspected in March 2026.']);
    expect((await db.query('SELECT asker_name, answer FROM listing_questions WHERE id = $1', [rows[0].id])).rows)
      .toEqual([{ asker_name: 'Dana R.', answer: 'Yes, inspected in March 2026.' }]);
    await expect(ask('Can I ask about my own listing here?')).rejects.toThrow(/your own listing/);
  });
  it('denies guest and unrelated member moderation', async () => {
    const id = (await db.query<{id: string}>('SELECT id FROM listing_questions LIMIT 1')).rows[0].id;
    for (const uid of [null, BUYER]) {
      await as(uid);
      for (const fn of ['set_listing_question_hidden', 'set_listing_answer_hidden']) {
        await expect(db.query(`SELECT ${fn}($1, true)`, [id])).rejects.toThrow(/Only the listing owner or an admin/);
      }
    }
  });

  it.each([HOST, ADMIN])('allows moderator %s to hide and restore a question without deleting it', async (uid) => {
    const id = (await db.query<{id: string}>('SELECT id FROM listing_questions LIMIT 1')).rows[0].id;
    await as(uid);
    await db.query('SELECT set_listing_question_hidden($1, true)', [id]);
    await db.exec('SET ROLE anon');
    expect((await db.query('SELECT id FROM listing_questions WHERE id = $1', [id])).rows).toEqual([]);
    await db.exec('RESET ROLE');
    await db.exec('SET ROLE authenticated');
    expect((await db.query('SELECT status FROM listing_questions WHERE id = $1', [id])).rows).toEqual([{status: 'hidden'}]);
    await db.exec('RESET ROLE');
    await db.query('SELECT set_listing_question_hidden($1, false)', [id]);
    expect((await db.query('SELECT status FROM listing_questions WHERE id = $1', [id])).rows).toEqual([{status: 'visible'}]);
  });

  it.each([HOST, ADMIN])('allows moderator %s to hide and restore an answer without leaking text or emailing', async (uid) => {
    const id = (await db.query<{id: string}>('SELECT id FROM listing_questions WHERE answer IS NOT NULL LIMIT 1')).rows[0].id;
    const before = (await db.query('SELECT count(*) FROM notifications')).rows;
    await as(uid);
    await db.query('SELECT set_listing_answer_hidden($1, true)', [id]);
    await db.exec('SET ROLE anon');
    expect((await db.query('SELECT answer, answer_hidden FROM listing_questions WHERE id = $1', [id])).rows).toEqual([{answer: null, answer_hidden: true}]);
    await expect(db.query('SELECT * FROM listing_question_hidden_answers')).rejects.toThrow(/permission denied/);
    await db.exec('RESET ROLE');
    await as(HOST);
    await expect(db.query('SELECT answer_listing_question($1, $2)', [id, 'New answer'])).rejects.toThrow(/Restore the hidden answer/);
    await as(uid);
    await db.query('SELECT set_listing_answer_hidden($1, false)', [id]);
    expect((await db.query('SELECT answer, answer_hidden FROM listing_questions WHERE id = $1', [id])).rows).toEqual([{answer: 'Yes, inspected in March 2026.', answer_hidden: false}]);
    expect((await db.query('SELECT count(*) FROM notifications')).rows).toEqual(before);
  });

});
