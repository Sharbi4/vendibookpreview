-- Public questions and answers on a listing (owner 2026-12-21).
-- Anyone can ask, the seller answers, both are shown on the listing.
-- Unlike private messages, phone numbers, email addresses, links and
-- payment-app names are refused here because the text is public.

CREATE OR REPLACE FUNCTION public.public_question_problem(body text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $fn$
DECLARE b text := lower(normalize(coalesce(body, ''), NFKC));
BEGIN
  IF public.message_contact_info_problem(body) IS NOT NULL
     OR b ~ '(https?://|www\.)\S+'
     OR b ~ '\m[a-z0-9-]+\.(com|net|org|io|co|me|ly|link|xyz|info|biz|app|site|online|shop)\M'
     OR b ~ '(^|\s)@[a-z0-9_.]{3,}'
     OR b ~ '\m(whats\s?app|telegram|wechat|snapchat|instagram|cash\s?app|zelle|venmo|western\s?union|money\s?gram)\M' THEN
    RETURN 'Phone numbers, email addresses, links and payment apps can''t be posted in public questions. To share contact details, send a private message instead.';
  END IF;
  RETURN NULL;
END
$fn$;

-- "Maria Gonzalez" -> "Maria G."; never a full surname.
CREATE OR REPLACE FUNCTION public.public_question_name(full_name text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path TO 'public'
AS $fn$
DECLARE parts text[] := regexp_split_to_array(btrim(regexp_replace(coalesce(full_name, ''), '\s+', ' ', 'g')), ' ');
BEGIN
  IF coalesce(parts[1], '') = '' THEN RETURN 'Vendibook member'; END IF;
  IF coalesce(parts[2], '') = '' THEN RETURN left(parts[1], 30); END IF;
  RETURN left(parts[1], 30) || ' ' || upper(left(parts[2], 1)) || '.';
END
$fn$;

CREATE TABLE public.listing_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  host_id uuid NOT NULL,
  asker_name text NOT NULL,
  question text NOT NULL,
  answer text,
  answered_at timestamptz,
  status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_questions_listing_idx ON public.listing_questions (listing_id, created_at DESC);
CREATE INDEX listing_questions_host_idx ON public.listing_questions (host_id);

GRANT SELECT ON public.listing_questions TO anon, authenticated;
GRANT ALL ON public.listing_questions TO service_role;
ALTER TABLE public.listing_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors read visible questions" ON public.listing_questions
  FOR SELECT TO anon USING (status = 'visible');
CREATE POLICY "Members read visible questions, sellers and admins read all" ON public.listing_questions
  FOR SELECT TO authenticated
  USING (status = 'visible' OR host_id = (SELECT auth.uid()) OR (SELECT public.is_admin((SELECT auth.uid()))));

-- Private: who asked. Never readable from the app; used to tell the asker about the answer.
CREATE TABLE public.listing_question_askers (
  question_id uuid PRIMARY KEY REFERENCES public.listing_questions(id) ON DELETE CASCADE,
  user_id uuid,
  email text NOT NULL,
  seller_notified_at timestamptz,
  asker_notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_question_askers_email_idx ON public.listing_question_askers (email, created_at DESC);
CREATE INDEX listing_question_askers_user_idx ON public.listing_question_askers (user_id);
GRANT ALL ON public.listing_question_askers TO service_role;
ALTER TABLE public.listing_question_askers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ask_listing_question(
  p_listing_id uuid, p_question text, p_name text DEFAULT NULL, p_email text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  uid uuid := auth.uid();
  l record;
  prof record;
  q text := btrim(regexp_replace(coalesce(p_question, ''), '\s+', ' ', 'g'));
  nm text;
  em text;
  problem text;
  new_id uuid;
BEGIN
  SELECT id, host_id, title, status::text AS status, deleted_at INTO l FROM listings WHERE id = p_listing_id;
  IF l.id IS NULL OR l.status <> 'published' OR l.deleted_at IS NOT NULL THEN
    RAISE EXCEPTION 'This listing is not taking questions right now.';
  END IF;
  IF uid IS NOT NULL AND uid = l.host_id THEN
    RAISE EXCEPTION 'You can''t ask a question on your own listing.';
  END IF;
  IF char_length(q) < 10 THEN RAISE EXCEPTION 'Please write a little more so the seller can answer.'; END IF;
  IF char_length(q) > 500 THEN RAISE EXCEPTION 'Please keep your question under 500 characters.'; END IF;
  problem := public_question_problem(q);
  IF problem IS NOT NULL THEN RAISE EXCEPTION '%', problem; END IF;

  IF uid IS NOT NULL THEN
    SELECT first_name, last_name, full_name, email INTO prof FROM profiles WHERE id = uid;
    nm := public_question_name(coalesce(nullif(btrim(concat_ws(' ', prof.first_name, prof.last_name)), ''), prof.full_name));
    em := lower(btrim(coalesce(prof.email, '')));
    IF em = '' THEN RAISE EXCEPTION 'Add an email address to your account before asking a question.'; END IF;
  ELSE
    nm := btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
    em := lower(btrim(coalesce(p_email, '')));
    IF char_length(nm) < 2 OR char_length(nm) > 60 OR public_question_problem(nm) IS NOT NULL THEN
      RAISE EXCEPTION 'Please enter your name.';
    END IF;
    IF em !~ '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' OR char_length(em) > 254 THEN
      RAISE EXCEPTION 'Please enter a valid email address so we can tell you when the seller answers.';
    END IF;
    nm := public_question_name(nm);
  END IF;

  IF EXISTS (SELECT 1 FROM listing_questions WHERE listing_id = l.id AND lower(question) = lower(q)) THEN
    RAISE EXCEPTION 'That question has already been asked on this listing.';
  END IF;
  IF (SELECT count(*) FROM listing_question_askers a JOIN listing_questions x ON x.id = a.question_id
      WHERE (a.email = em OR (uid IS NOT NULL AND a.user_id = uid))
        AND a.created_at > now() - interval '24 hours' AND x.listing_id = l.id) >= 3 THEN
    RAISE EXCEPTION 'You''ve asked three questions on this listing today. Please try again tomorrow.';
  END IF;
  IF (SELECT count(*) FROM listing_question_askers a
      WHERE (a.email = em OR (uid IS NOT NULL AND a.user_id = uid))
        AND a.created_at > now() - interval '24 hours') >= 10 THEN
    RAISE EXCEPTION 'You''ve reached today''s limit for public questions. Please try again tomorrow.';
  END IF;

  INSERT INTO listing_questions (listing_id, host_id, asker_name, question)
  VALUES (l.id, l.host_id, nm, q) RETURNING id INTO new_id;
  INSERT INTO listing_question_askers (question_id, user_id, email) VALUES (new_id, uid, em);
  INSERT INTO notifications (user_id, type, title, message, link)
  VALUES (l.host_id, 'listing_question', 'New question on your listing',
          left(nm || ' asked: ' || q, 200), '/listing/' || l.id || '#questions');
  RETURN new_id;
END
$fn$;

CREATE OR REPLACE FUNCTION public.answer_listing_question(p_question_id uuid, p_answer text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE
  uid uuid := auth.uid();
  qrow record;
  asker uuid;
  a text := btrim(regexp_replace(coalesce(p_answer, ''), '[ \t]+', ' ', 'g'));
  problem text;
BEGIN
  SELECT * INTO qrow FROM listing_questions WHERE id = p_question_id;
  IF uid IS NULL OR qrow.id IS NULL OR qrow.host_id <> uid THEN
    RAISE EXCEPTION 'Only the owner of this listing can answer.';
  END IF;
  IF qrow.status <> 'visible' THEN RAISE EXCEPTION 'This question was removed.'; END IF;
  IF char_length(a) < 2 THEN RAISE EXCEPTION 'Please write an answer.'; END IF;
  IF char_length(a) > 1000 THEN RAISE EXCEPTION 'Please keep your answer under 1,000 characters.'; END IF;
  problem := public_question_problem(a);
  IF problem IS NOT NULL THEN RAISE EXCEPTION '%', problem; END IF;

  UPDATE listing_questions SET answer = a, answered_at = now() WHERE id = qrow.id;
  IF qrow.answer IS NULL THEN
    SELECT user_id INTO asker FROM listing_question_askers WHERE question_id = qrow.id;
    IF asker IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, message, link)
      VALUES (asker, 'listing_question_answered', 'Your question was answered',
              left(a, 200), '/listing/' || qrow.listing_id || '#questions');
    END IF;
  END IF;
END
$fn$;

CREATE OR REPLACE FUNCTION public.set_listing_question_hidden(p_question_id uuid, p_hidden boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $fn$
DECLARE uid uuid := auth.uid(); owner_id uuid;
BEGIN
  SELECT host_id INTO owner_id FROM listing_questions WHERE id = p_question_id;
  IF uid IS NULL OR owner_id IS NULL OR NOT (owner_id = uid OR public.is_admin(uid)) THEN
    RAISE EXCEPTION 'Only the owner of this listing can remove a question.';
  END IF;
  UPDATE listing_questions SET status = CASE WHEN p_hidden THEN 'hidden' ELSE 'visible' END WHERE id = p_question_id;
END
$fn$;

REVOKE EXECUTE ON FUNCTION public.ask_listing_question(uuid, text, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.answer_listing_question(uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.set_listing_question_hidden(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ask_listing_question(uuid, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.answer_listing_question(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_listing_question_hidden(uuid, boolean) TO authenticated, service_role;

-- This project grants table access to site roles by default; the private asker table gets none.
REVOKE ALL ON public.listing_question_askers FROM PUBLIC, anon, authenticated;
