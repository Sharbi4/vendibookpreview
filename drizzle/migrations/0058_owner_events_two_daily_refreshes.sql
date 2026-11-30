CREATE OR REPLACE FUNCTION public.claim_owner_events_budget(p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE day_start timestamptz := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'; used integer;
BEGIN
 IF p_user_id IS NULL THEN RAISE EXCEPTION 'Member required'; END IF;
 PERFORM pg_advisory_xact_lock(192704, 1);
 SELECT count(*) INTO used FROM public.owner_event_usage WHERE user_id=p_user_id AND created_at>=day_start;
 IF used>=3 THEN RETURN jsonb_build_object('allowed',false,'reason','daily','remaining',0); END IF;
 IF EXISTS(SELECT 1 FROM public.owner_event_usage WHERE user_id=p_user_id AND created_at>now()-interval '1 minute') THEN RETURN jsonb_build_object('allowed',false,'reason','minute','remaining',3-used); END IF;
 IF (SELECT count(*) FROM public.owner_event_usage WHERE created_at>=day_start)>=100 THEN RETURN jsonb_build_object('allowed',false,'reason','global','remaining',3-used); END IF;
 INSERT INTO public.owner_event_usage(user_id) VALUES(p_user_id);
 DELETE FROM public.owner_event_usage WHERE created_at<now()-interval '30 days';
 RETURN jsonb_build_object('allowed',true,'remaining',2-used);
END;
$$;
REVOKE ALL ON FUNCTION public.claim_owner_events_budget(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_owner_events_budget(uuid) TO service_role;