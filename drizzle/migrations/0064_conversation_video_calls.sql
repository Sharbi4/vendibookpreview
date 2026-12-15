CREATE TABLE public.conversation_video_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  caller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  callee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  provider text NOT NULL DEFAULT 'daily' CHECK (provider IN ('daily')),
  status text NOT NULL DEFAULT 'ringing' CHECK (status IN ('ringing','accepted','active','declined','missed','cancelled','ended','failed')),
  room_name text NOT NULL UNIQUE,
  room_url text,
  ringing_expires_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  accepted_at timestamptz,
  caller_joined_at timestamptz,
  callee_joined_at timestamptz,
  ended_at timestamptz,
  ended_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  end_reason text CHECK (end_reason IN ('cancelled','declined','missed','participant_ended','expired','provider_ended','provider_error')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (caller_id <> callee_id),
  CHECK (ringing_expires_at <= expires_at)
);

GRANT SELECT ON public.conversation_video_calls TO authenticated;
GRANT ALL ON public.conversation_video_calls TO service_role;
ALTER TABLE public.conversation_video_calls ENABLE ROW LEVEL SECURITY;

CREATE POLICY conversation_video_calls_participant_read
ON public.conversation_video_calls
FOR SELECT TO authenticated
USING (
  auth.uid() IN (caller_id, callee_id)
  AND EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = conversation_id
      AND auth.uid() IN (c.host_id, c.shopper_id)
  )
);

CREATE INDEX conversation_video_calls_conversation_created_idx
  ON public.conversation_video_calls(conversation_id, created_at DESC);
CREATE INDEX conversation_video_calls_caller_idx
  ON public.conversation_video_calls(caller_id);
CREATE INDEX conversation_video_calls_callee_idx
  ON public.conversation_video_calls(callee_id);
CREATE INDEX conversation_video_calls_status_idx
  ON public.conversation_video_calls(status, expires_at);
CREATE UNIQUE INDEX conversation_video_calls_one_open_per_conversation
  ON public.conversation_video_calls(conversation_id)
  WHERE status IN ('ringing','accepted','active');

CREATE TRIGGER conversation_video_calls_updated
BEFORE UPDATE ON public.conversation_video_calls
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_video_calls;