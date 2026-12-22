-- Hidden answer text must never remain in a publicly readable row.
ALTER TABLE public.listing_questions ADD COLUMN answer_hidden boolean NOT NULL DEFAULT false;
CREATE TABLE public.listing_question_hidden_answers (
 question_id uuid PRIMARY KEY REFERENCES public.listing_questions(id) ON DELETE CASCADE,
 answer text NOT NULL
);
REVOKE ALL ON public.listing_question_hidden_answers FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.listing_question_hidden_answers TO service_role;
ALTER TABLE public.listing_question_hidden_answers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_listing_answer_hidden(p_question_id uuid, p_hidden boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE uid uuid := auth.uid(); qrow record; saved_answer text;
BEGIN
 SELECT * INTO qrow FROM listing_questions WHERE id = p_question_id FOR UPDATE;
 IF uid IS NULL OR qrow.id IS NULL OR NOT (qrow.host_id = uid OR public.is_admin(uid)) THEN
  RAISE EXCEPTION 'Only the listing owner or an admin can moderate answers.';
 END IF;
 IF p_hidden IS NULL THEN RAISE EXCEPTION 'Choose hide or restore.'; END IF;
 IF p_hidden = qrow.answer_hidden THEN RETURN; END IF;
 IF p_hidden THEN
  IF qrow.answer IS NULL THEN RAISE EXCEPTION 'There is no answer to hide.'; END IF;
  INSERT INTO listing_question_hidden_answers(question_id, answer) VALUES(qrow.id, qrow.answer);
  UPDATE listing_questions SET answer = NULL, answer_hidden = true WHERE id = qrow.id;
 ELSE
  SELECT answer INTO saved_answer FROM listing_question_hidden_answers WHERE question_id = qrow.id;
  IF saved_answer IS NULL THEN RAISE EXCEPTION 'There is no hidden answer to restore.'; END IF;
  IF public_question_problem(saved_answer) IS NOT NULL THEN RAISE EXCEPTION 'This answer contains contact details and cannot be restored.'; END IF;
  UPDATE listing_questions SET answer = saved_answer, answer_hidden = false WHERE id = qrow.id;
  DELETE FROM listing_question_hidden_answers WHERE question_id = qrow.id;
 END IF;
END $fn$;
REVOKE EXECUTE ON FUNCTION public.set_listing_answer_hidden(uuid,boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_listing_answer_hidden(uuid,boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.set_listing_question_hidden(p_question_id uuid, p_hidden boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE uid uuid := auth.uid(); owner_id uuid;
BEGIN
 SELECT host_id INTO owner_id FROM listing_questions WHERE id = p_question_id FOR UPDATE;
 IF uid IS NULL OR owner_id IS NULL OR NOT (owner_id = uid OR public.is_admin(uid)) THEN
  RAISE EXCEPTION 'Only the listing owner or an admin can moderate questions.';
 END IF;
 IF p_hidden IS NULL THEN RAISE EXCEPTION 'Choose hide or restore.'; END IF;
 UPDATE listing_questions SET status = CASE WHEN p_hidden THEN 'hidden' ELSE 'visible' END WHERE id = p_question_id;
END $fn$;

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
  SELECT * INTO qrow FROM listing_questions WHERE id = p_question_id FOR UPDATE;
  IF uid IS NULL OR qrow.id IS NULL OR qrow.host_id <> uid THEN
    RAISE EXCEPTION 'Only the owner of this listing can answer.';
  END IF;
  IF qrow.status <> 'visible' THEN RAISE EXCEPTION 'This question was removed.'; END IF;
  IF qrow.answer_hidden THEN RAISE EXCEPTION 'Restore the hidden answer before editing it.'; END IF;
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

