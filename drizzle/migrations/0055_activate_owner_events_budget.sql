-- Isolated service-only budget ledger; deliberately contains no location or research content.
CREATE TABLE public.owner_event_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.owner_event_usage TO service_role;
ALTER TABLE public.owner_event_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY service_budget ON public.owner_event_usage FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX owner_event_usage_member_time ON public.owner_event_usage(user_id, created_at DESC);
CREATE INDEX owner_event_usage_time ON public.owner_event_usage(created_at DESC);

CREATE OR REPLACE FUNCTION public.claim_owner_events_budget(p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
  IF p_user_id IS NULL THEN RAISE EXCEPTION 'Member required'; END IF;
  -- Serialize all claims, including different users: counts and insertion are one transaction.
  PERFORM pg_advisory_xact_lock(192704, 1);
  IF EXISTS (SELECT 1 FROM public.owner_event_usage WHERE user_id=p_user_id AND created_at > now()-interval '1 minute')
    OR (SELECT count(*) FROM public.owner_event_usage WHERE user_id=p_user_id AND created_at>=day_start) >= 6
    OR (SELECT count(*) FROM public.owner_event_usage WHERE created_at>=day_start) >= 100
  THEN RETURN jsonb_build_object('allowed', false); END IF;
  INSERT INTO public.owner_event_usage(user_id) VALUES(p_user_id);
  DELETE FROM public.owner_event_usage WHERE created_at < now()-interval '30 days';
  RETURN jsonb_build_object('allowed', true);
END;
$$;
REVOKE ALL ON FUNCTION public.claim_owner_events_budget(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_owner_events_budget(uuid) TO service_role;
