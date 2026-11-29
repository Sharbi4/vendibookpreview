import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { createCommunityHandler } from '../../supabase/functions/owner-university-community/handler';
import { COMMUNITY_LIMITS, CommunityError, validateCommunityInput } from '../../supabase/functions/owner-university-community/validation';
const a = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', b = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', c = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const p1 = '11111111-1111-4111-8111-111111111111', p2 = '22222222-2222-4222-8222-222222222222';
type Feed = { joined: boolean; canContribute: boolean; posts: { id: string; body: string; authorLabel: string; comments: { body: string; authorLabel: string }[] }[] };
describe('community database access and real participation', () => {
  let db: PGlite;
  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
      CREATE SCHEMA auth; CREATE TYPE public.app_role AS ENUM('admin','host','shopper');
      CREATE TABLE auth.users(id uuid PRIMARY KEY,is_anonymous boolean DEFAULT false,banned_until timestamptz);
      INSERT INTO auth.users(id) VALUES('${a}'),('${b}'),('${c}');
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$ SELECT nullif(current_setting('test.uid',true),'')::uuid $$;
      CREATE FUNCTION public.has_role(uuid,app_role) RETURNS boolean LANGUAGE sql AS $$ SELECT $1='${c}'::uuid AND $2='admin' $$;
      CREATE TABLE public.profiles(id uuid PRIMARY KEY,account_suspended boolean DEFAULT false,identity_verified boolean DEFAULT true,first_name text,last_name text);
      CREATE TABLE public.account_closures(user_id uuid PRIMARY KEY);
      INSERT INTO public.profiles(id,first_name,last_name) VALUES('${a}','Alex','Owner'),('${b}','Blair','Cook'),('${c}','Casey','Chef');`);
    for (const file of ['0052_owner_university_community_tables', '0053_owner_university_community_feed', '0054_owner_university_community_actions']) await db.exec(readFileSync(`drizzle/migrations/${file}.sql`, 'utf8'));
    await db.exec(readFileSync('supabase/functions/owner-university-events/budget.sql','utf8'));
    await db.exec(readFileSync('drizzle/migrations/0056_community_content_and_budget_safety.sql','utf8'));
    await db.exec(readFileSync('drizzle/migrations/0057_community_auth_lifecycle_guard.sql','utf8'));
  }, 30000);
  beforeEach(async () => {
    await db.exec(`RESET ROLE; TRUNCATE owner_university_comments,owner_university_posts,owner_university_memberships,owner_university_usage,account_closures;
      UPDATE profiles SET account_suspended=false,identity_verified=true;
      UPDATE auth.users SET banned_until=null,is_anonymous=false;
      SET test.uid='${a}';`);
  });
  afterAll(async () => { await db?.close(); });
  const act = async (action: string, body: string | null = null, postId: string | null = null, sort = 'recent') =>
    (await db.query<{ result: Feed }>('SELECT public.owner_university_community_action($1,$2,$3,$4::uuid) AS result', [action, sort, body, postId])).rows[0].result;
  const joinAll = async () => { await db.exec(`INSERT INTO owner_university_memberships(user_id) SELECT id FROM profiles`); };
  const seedPosts = async () => {
    await joinAll();
    await db.exec(`INSERT INTO owner_university_posts(id,author_id,body,moderation_status,created_at) VALUES('${p1}','${a}','Newer discussion','approved',now()-interval '1 hour'),('${p2}','${a}','Older discussion','approved',now()-interval '2 hours')`);
  };
  it('returns an honest empty feed and requires explicit join before a write', async () => {
    expect(await act('feed')).toEqual({ joined: false, canContribute: true, posts: [] });
    await expect(act('post', 'My service experiment')).rejects.toThrow('Join before writing');
    expect((await act('join')).joined).toBe(true);
    expect((await act('post', 'My service experiment')).posts[0]).toMatchObject({ body: 'My service experiment', authorLabel: 'Alex O.' });
  });
  it('runs the endpoint join → post → comment → feed contract against isolated database fixtures', async () => {
    const handler=createCommunityHandler({authenticate:async()=>true,act:async(_req,input)=>act(input.action,input.body??null,input.postId??null,input.sort)},{});
    const call=async(body:unknown)=>(await handler(new Request('https://fixture.example.org',{method:'POST',body:JSON.stringify(body)}))).json() as Promise<Feed>;
    expect((await call({action:'join'})).joined).toBe(true);
    const created=await call({action:'post',body:'My service experiment'});
    const postId=created.posts[0].id;
    expect((await call({action:'comment',postId,body:'A real fixture response'})).posts[0].comments[0].body).toBe('A real fixture response');
    expect((await call({action:'feed',sort:'trending'})).posts[0].body).toBe('My service experiment');
  });
  it('joining is idempotent and author ownership comes only from authentication', async () => {
    await act('join'); await act('join'); await act('post', 'One actual contribution');
    expect((await db.query('SELECT user_id FROM owner_university_memberships')).rows).toEqual([{ user_id: a }]);
    expect((await db.query('SELECT author_id FROM owner_university_posts')).rows).toEqual([{ author_id: a }]);
  });
  it('requires identity verification for posts/comments but not joining or reading', async () => {
    await db.exec(`UPDATE profiles SET identity_verified=false WHERE id='${a}'`);
    expect((await act('join')).canContribute).toBe(false);
    await expect(act('post','Hello operators')).rejects.toThrow('Identity verification');
  });
  it.each(['Email me: owner@example.com', 'owner (at) example dot com', 'Call 520-555-1111', 'https://example.com', 'Send a deposit through Venmo', 'I will kill you', 'Our WhatsApp group', '<script>unsafe</script>'])('holds unsafe/contact/payment content: %s', async body => {
    await act('join'); expect((await act('post',body)).posts).toEqual([]);
    expect((await db.query('SELECT moderation_status FROM owner_university_posts')).rows).toEqual([{ moderation_status: 'held' }]);
  });
  it('held originals are private to author/admin, never in another member feed', async () => {
    await act('join'); await act('post','Call me at 5205551111');
    await db.exec(`SET ROLE authenticated; SET test.uid='${b}'`);
    expect((await db.query('SELECT body FROM owner_university_posts')).rows).toEqual([]);
    await db.exec(`SET test.uid='${a}'`); expect((await db.query('SELECT body FROM owner_university_posts')).rows).toHaveLength(1);
    await db.exec(`SET test.uid='${c}'`); expect((await db.query('SELECT body FROM owner_university_posts')).rows).toHaveLength(1);
    expect((await act('feed')).posts).toEqual([]);
  });
  it('unsafe originals cannot be manually promoted into visible content',async()=>{
    await act('join');await act('post','Contact owner@example.com');
    await expect(db.query("UPDATE owner_university_posts SET moderation_status='approved'")).rejects.toThrow('owner_university_post_approved_safe');
  });
  it('comments require a visible approved post and unsafe replies are held', async () => {
    await seedPosts();
    expect((await act('comment','That experiment worked for us',p1)).posts.find(p=>p.id===p1)?.comments).toHaveLength(1);
    await act('comment','Email owner@example.com',p1);
    expect((await act('feed')).posts.find(p=>p.id===p1)?.comments).toHaveLength(1);
    await expect(act('comment','Hello','99999999-9999-4999-8999-999999999999')).rejects.toThrow('Post unavailable');
  });
  it.each(['closed','suspended'])('protects %s accounts on feed/join/write and raw reads', async state => {
    await seedPosts();
    if (state==='closed') await db.exec(`INSERT INTO account_closures VALUES('${a}')`);
    else await db.exec(`UPDATE profiles SET account_suspended=true WHERE id='${a}'`);
    for(const action of ['feed','join','post','comment']) await expect(act(action, action==='post'||action==='comment'?'Body':null,action==='comment'?p1:null)).rejects.toThrow('Active account');
    await db.exec('SET ROLE authenticated'); expect((await db.query('SELECT body FROM owner_university_posts')).rows).toEqual([]);
  });
  it.each(['banned','anonymous'])('rejects %s auth identities even through direct RPC calls',async state=>{
    if(state==='banned')await db.exec(`UPDATE auth.users SET banned_until=now()+interval '1 day' WHERE id='${a}'`);
    else await db.exec(`UPDATE auth.users SET is_anonymous=true WHERE id='${a}'`);
    await expect(act('feed')).rejects.toThrow('Active account');
    await expect(act('join')).rejects.toThrow('Active account');
  });
  it('denies signed-out access, direct writes and arbitrary-user feed RPCs', async () => {
    await db.exec(`SET ROLE anon`); await expect(act('feed')).rejects.toThrow('permission denied');
    await expect(db.query('SELECT * FROM owner_university_posts')).rejects.toThrow('permission denied');
    await db.exec(`RESET ROLE; SET ROLE authenticated`);
    await expect(db.query(`INSERT INTO owner_university_memberships(user_id) VALUES('${a}')`)).rejects.toThrow('permission denied');
    await expect(db.query(`INSERT INTO owner_university_posts(author_id,body,moderation_status) VALUES('${a}','bypass','approved')`)).rejects.toThrow('permission denied');
    await expect(db.query(`SELECT owner_university_community_feed('${b}','recent')`)).rejects.toThrow('permission denied');
  });
  it('trending counts distinct participants, not repeated comments, and excludes activity older than seven days', async () => {
    await seedPosts();
    await db.exec(`INSERT INTO owner_university_comments(post_id,author_id,body,moderation_status) SELECT '${p1}','${b}','Repeated fixture comment','approved' FROM generate_series(1,12);
      INSERT INTO owner_university_comments(post_id,author_id,body,moderation_status) VALUES('${p2}','${b}','Different member','approved'),('${p2}','${c}','Third member','approved');
      INSERT INTO owner_university_comments(post_id,author_id,body,moderation_status,created_at) VALUES('${p1}','${c}','Old activity','approved',now()-interval '8 days')`);
    expect((await act('feed',null,null,'trending')).posts.map(p=>p.id)).toEqual([p2,p1]);
    expect((await act('feed')).posts.map(p=>p.id)).toEqual([p1,p2]);
    await db.exec(`UPDATE profiles SET account_suspended=true WHERE id='${c}'`);
    expect((await act('feed',null,null,'trending')).posts.map(p=>p.id)).toEqual([p1,p2]);
  });
  it('bounds output to thirty posts and ten comments per post', async () => {
    await seedPosts();
    await db.exec(`INSERT INTO owner_university_posts(author_id,body,moderation_status) SELECT '${a}','Fixture post '||g,'approved' FROM generate_series(1,40) g;
      INSERT INTO owner_university_comments(post_id,author_id,body,moderation_status) SELECT '${p1}','${b}','Fixture comment '||g,'approved' FROM generate_series(1,20) g;
      UPDATE owner_university_posts SET created_at=now()+interval '1 second' WHERE id='${p1}'`);
    const feed=await act('feed'); expect(feed.posts).toHaveLength(30); expect(feed.posts.find(p=>p.id===p1)?.comments).toHaveLength(10);
  });
  it('enforces sizes and three writes per minute / twenty per UTC day atomically', async () => {
    await act('join'); await expect(act('post','x'.repeat(2001))).rejects.toThrow('Invalid body');
    await act('post','First'); await act('post','Second'); await expect(act('post','Third')).rejects.toThrow('usage limit');
    await db.exec(`UPDATE owner_university_usage SET minute_start=now()-interval '2 minutes',daily_write_count=20`);
    await expect(act('post','Daily ceiling')).rejects.toThrow('usage limit');
    await db.exec(`UPDATE owner_university_usage SET day_start=current_date-1`); expect((await act('post','Next day')).posts.some(p=>p.body==='Next day')).toBe(true);
  });
  it('bounds feed requests to thirty per minute', async () => {
    await act('feed'); await db.exec('UPDATE owner_university_usage SET read_count=30'); await expect(act('feed')).rejects.toThrow('usage limit');
  });
});
describe('community endpoint validation', () => {
  const req=(body:unknown)=>new Request('https://example.org',{method:'POST',body:JSON.stringify(body)});
  it('rejects caller-supplied ownership or moderation fields',()=>{
    expect(()=>validateCommunityInput({action:'post',body:'Hello',userId:b})).toThrow();
    expect(()=>validateCommunityInput({action:'post',body:'Hello',moderation_status:'approved'})).toThrow();
    expect(()=>validateCommunityInput({action:'comment',body:'Hello',postId:'bad'})).toThrow();
  });
  it('checks authentication before database actions',async()=>{
    const act=vi.fn();const response=await createCommunityHandler({authenticate:async()=>false,act},{})(req({action:'feed'}));
    expect(response.status).toBe(401);expect(act).not.toHaveBeenCalled();
  });
  it('keeps upstream errors distinct from an empty feed',async()=>{
    const response=await createCommunityHandler({authenticate:async()=>true,act:async()=>{throw new CommunityError(503,'community_unavailable','Unavailable');}},{})(req({action:'feed'}));
    expect(response.status).toBe(503);expect(await response.json()).not.toHaveProperty('posts');
  });
  it('checks request and content bounds',async()=>{
    expect(COMMUNITY_LIMITS).toMatchObject({posts:30,commentsPerPost:10,writesPerMinute:3,writesPerDay:20});
    expect(()=>validateCommunityInput({action:'comment',body:'x'.repeat(1001),postId:p1})).toThrow();
    const response=await createCommunityHandler({authenticate:async()=>true,act:vi.fn()},{})(req({action:'post',body:'x'.repeat(12001)}));expect(response.status).toBe(413);
  });
});