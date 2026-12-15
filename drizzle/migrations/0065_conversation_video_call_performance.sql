DROP POLICY conversation_video_calls_participant_read ON public.conversation_video_calls;

CREATE POLICY conversation_video_calls_participant_read
ON public.conversation_video_calls
FOR SELECT TO authenticated
USING (
  (select auth.uid()) IN (caller_id, callee_id)
  AND EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id
      AND (select auth.uid()) IN (c.host_id, c.shopper_id)
  )
);

CREATE INDEX conversation_video_calls_ended_by_idx ON public.conversation_video_calls(ended_by);