// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const SENDER = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const RECIPIENT = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const OUTSIDER = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const THREAD = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const NAME = `${SENDER}/${THREAD}/title.jpg`;

describe('private conversation attachment access', () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`CREATE ROLE authenticated;
      CREATE SCHEMA auth; CREATE SCHEMA storage;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('test.uid', true), '')::uuid $$;
      CREATE FUNCTION storage.foldername(text) RETURNS text[] LANGUAGE sql IMMUTABLE AS $$ SELECT string_to_array($1, '/') $$;
      CREATE TABLE public.conversations (id uuid, host_id uuid, shopper_id uuid);
      CREATE TABLE public.conversation_messages (conversation_id uuid, attachment_url text);
      CREATE TABLE storage.objects (bucket_id text, name text);
      GRANT USAGE ON SCHEMA storage, auth TO authenticated;
      GRANT SELECT ON public.conversations, public.conversation_messages, storage.objects TO authenticated;
      ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
      INSERT INTO public.conversations VALUES ('${THREAD}', '${SENDER}', '${RECIPIENT}');
      INSERT INTO public.conversation_messages VALUES ('${THREAD}', 'https://x/storage/v1/object/sign/message-attachments/${NAME}?token=sample');
      INSERT INTO storage.objects VALUES ('message-attachments', '${NAME}'),
        ('message-attachments', '${SENDER}/${THREAD}/unattached.jpg'),
        ('message-attachments', '${SENDER}/${OUTSIDER}/title.jpg');`);
    await db.exec(readFileSync('drizzle/migrations/0074_conversation_attachment_read_access.sql', 'utf8'));
  }, 60000);
  afterAll(async () => { await db.close(); });

  it.each([SENDER, RECIPIENT])('lets participant %s read only an attachment posted in their conversation', async (uid) => {
    await db.exec(`SELECT set_config('test.uid', '${uid}', false); SET ROLE authenticated`);
    expect((await db.query('SELECT name FROM storage.objects ORDER BY name')).rows).toEqual([{ name: NAME }]);
    await db.exec('RESET ROLE');
  });

  it('does not give an unrelated member access to conversation files', async () => {
    await db.exec(`SELECT set_config('test.uid', '${OUTSIDER}', false); SET ROLE authenticated`);
    expect((await db.query('SELECT name FROM storage.objects')).rows).toEqual([]);
    await db.exec('RESET ROLE');
  });
});
