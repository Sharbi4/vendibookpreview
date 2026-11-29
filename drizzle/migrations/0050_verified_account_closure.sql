CREATE TABLE public.account_closure_requests (
 user_id uuid PRIMARY KEY,
 request_id uuid NOT NULL DEFAULT gen_random_uuid(),
 email text NOT NULL,
 phone text,
 channel text NOT NULL CHECK(channel IN ('email','sms')),
 reason text NOT NULL,
 comments text NOT NULL DEFAULT '',
 started_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '10 minutes',
 verified_at timestamptz,
 consumed_at timestamptz,
 attempts integer NOT NULL DEFAULT 0,
 send_count integer NOT NULL DEFAULT 1,
 window_started_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.account_closure_requests TO service_role;
ALTER TABLE public.account_closure_requests ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.account_closure_requests IS 'Private closure feedback and short-lived server-verified ownership proof; no client writes or seller access.';

CREATE OR REPLACE FUNCTION public.start_account_closure_request(p_user_id uuid,p_email text,p_phone text,p_channel text,p_reason text,p_comments text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.account_closure_requests; rid uuid:=gen_random_uuid();
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text,431));
 SELECT * INTO r FROM public.account_closure_requests WHERE user_id=p_user_id FOR UPDATE;
 IF FOUND AND r.started_at>now()-interval '60 seconds' THEN RAISE EXCEPTION 'Wait one minute before requesting another code.'; END IF;
 IF r.window_started_at>now()-interval '1 hour' AND r.send_count>=6 THEN RAISE EXCEPTION 'Too many verification requests. Try again in an hour.'; END IF;
 INSERT INTO public.account_closure_requests(user_id,request_id,email,phone,channel,reason,comments)
 VALUES(p_user_id,rid,p_email,p_phone,p_channel,p_reason,p_comments)
 ON CONFLICT(user_id) DO UPDATE SET request_id=rid,email=p_email,phone=p_phone,channel=p_channel,reason=p_reason,comments=p_comments,
 started_at=now(),expires_at=now()+interval '10 minutes',verified_at=null,consumed_at=null,attempts=0,
 send_count=CASE WHEN r.window_started_at>now()-interval '1 hour' THEN r.send_count+1 ELSE 1 END,
 window_started_at=CASE WHEN r.window_started_at>now()-interval '1 hour' THEN r.window_started_at ELSE now() END;
 RETURN rid;
END $$;
REVOKE ALL ON FUNCTION public.start_account_closure_request(uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.start_account_closure_request(uuid,text,text,text,text,text) TO service_role;

CREATE OR REPLACE FUNCTION public.claim_account_closure_attempt(p_user_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.account_closure_requests;
BEGIN
 SELECT * INTO r FROM public.account_closure_requests WHERE user_id=p_user_id FOR UPDATE;
 IF NOT FOUND OR r.consumed_at IS NOT NULL OR r.expires_at<=now() THEN RAISE EXCEPTION 'Your verification request expired. Request a new code.'; END IF;
 IF r.attempts>=5 THEN RAISE EXCEPTION 'Too many incorrect codes. Request a new code.'; END IF;
 UPDATE public.account_closure_requests SET attempts=attempts+1 WHERE user_id=p_user_id;
 RETURN to_jsonb(r);
END $$;
REVOKE ALL ON FUNCTION public.claim_account_closure_attempt(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_account_closure_attempt(uuid) TO service_role;

ALTER FUNCTION public.close_my_account(text) RENAME TO close_my_account_unverified_internal;
REVOKE ALL ON FUNCTION public.close_my_account_unverified_internal(text) FROM PUBLIC,anon,authenticated;
CREATE FUNCTION public.close_my_account(confirmation text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,auth AS $$
DECLARE uid uuid:=auth.uid(); r public.account_closure_requests; result jsonb;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to close your account.' USING ERRCODE='28000'; END IF;
 IF confirmation IS DISTINCT FROM 'CLOSE' THEN RAISE EXCEPTION 'Confirm account closure.' USING ERRCODE='22023'; END IF;
 SELECT * INTO r FROM public.account_closure_requests WHERE user_id=uid FOR UPDATE;
 IF NOT FOUND OR r.verified_at IS NULL OR r.consumed_at IS NOT NULL OR r.expires_at<=now()
 OR lower(r.email) IS DISTINCT FROM (SELECT lower(email) FROM auth.users WHERE id=uid)
 THEN RAISE EXCEPTION 'Verify your account email or text code before closing.' USING ERRCODE='28000'; END IF;
 result:=public.close_my_account_unverified_internal(confirmation);
 IF (result->>'closed')::boolean THEN UPDATE public.account_closure_requests SET consumed_at=now() WHERE user_id=uid; END IF;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.close_my_account(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.close_my_account(text) TO authenticated;