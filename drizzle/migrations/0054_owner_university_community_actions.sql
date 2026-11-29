CREATE FUNCTION public.owner_university_community_action(p_action text,p_sort text DEFAULT 'recent',p_body text DEFAULT NULL,p_post_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); usage public.owner_university_usage; clean text; safe boolean; verified boolean; writing boolean; minute_now timestamptz:=date_trunc('minute',now()); day_now date:=(now() AT TIME ZONE 'UTC')::date;
BEGIN
 IF uid IS NULL OR NOT public.owner_university_account_active(uid) THEN RAISE EXCEPTION 'Active account required' USING ERRCODE='28000'; END IF;
 IF p_action IS NULL OR p_action NOT IN ('feed','join','post','comment') OR p_sort IS NULL OR p_sort NOT IN ('recent','trending') THEN RAISE EXCEPTION 'Invalid community action' USING ERRCODE='22023'; END IF;
 SELECT coalesce(identity_verified,false) INTO verified FROM public.profiles WHERE id=uid;
 writing:=p_action IN ('post','comment');
 IF writing AND NOT EXISTS(SELECT 1 FROM public.owner_university_memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Join before writing' USING ERRCODE='42501'; END IF;
 IF writing AND NOT verified THEN RAISE EXCEPTION 'Identity verification required to contribute' USING ERRCODE='P0403'; END IF;
 IF writing THEN
 clean:=trim(translate(normalize(coalesce(p_body,''),NFKC),chr(8203)||chr(8204)||chr(8205)||chr(65279),''));
 IF char_length(clean)<1 OR char_length(clean)>(CASE WHEN p_action='post' THEN 2000 ELSE 1000 END) OR clean ~ '[\x01-\x08\x0B\x0C\x0E-\x1F]' THEN RAISE EXCEPTION 'Invalid body' USING ERRCODE='22023'; END IF;
 IF (p_action='post' AND p_post_id IS NOT NULL) OR (p_action='comment' AND NOT EXISTS(SELECT 1 FROM public.owner_university_posts WHERE id=p_post_id AND moderation_status='approved' AND public.owner_university_account_active(author_id))) THEN RAISE EXCEPTION 'Post unavailable' USING ERRCODE='22023'; END IF;
 ELSIF p_body IS NOT NULL OR p_post_id IS NOT NULL THEN RAISE EXCEPTION 'Unexpected content' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,7241));
 INSERT INTO public.owner_university_usage(user_id,minute_start,day_start) VALUES(uid,minute_now,day_now) ON CONFLICT(user_id) DO NOTHING;
 SELECT * INTO usage FROM public.owner_university_usage WHERE user_id=uid FOR UPDATE;
 IF usage.minute_start<>minute_now THEN usage.read_count:=0; usage.write_count:=0; END IF;
 IF usage.day_start<>day_now THEN usage.daily_write_count:=0; END IF;
 IF usage.read_count>=30 OR (p_action<>'feed' AND (usage.write_count>=3 OR usage.daily_write_count>=20)) THEN RAISE EXCEPTION 'Community usage limit reached' USING ERRCODE='P0429'; END IF;
 UPDATE public.owner_university_usage SET minute_start=minute_now,day_start=day_now,read_count=usage.read_count+1,write_count=usage.write_count+CASE WHEN p_action<>'feed' THEN 1 ELSE 0 END,daily_write_count=usage.daily_write_count+CASE WHEN p_action<>'feed' THEN 1 ELSE 0 END WHERE user_id=uid;
 IF p_action='join' THEN INSERT INTO public.owner_university_memberships(user_id) VALUES(uid) ON CONFLICT(user_id) DO NOTHING; END IF;
 IF writing THEN
 safe:=public.owner_university_safe_body(clean);
 IF p_action='post' THEN INSERT INTO public.owner_university_posts(author_id,body,moderation_status,moderation_reason) VALUES(uid,clean,CASE WHEN safe THEN 'approved' ELSE 'held' END,CASE WHEN safe THEN NULL ELSE 'contact_payment_or_unsafe' END);
 ELSE INSERT INTO public.owner_university_comments(post_id,author_id,body,moderation_status,moderation_reason) VALUES(p_post_id,uid,clean,CASE WHEN safe THEN 'approved' ELSE 'held' END,CASE WHEN safe THEN NULL ELSE 'contact_payment_or_unsafe' END); END IF;
 END IF;
 RETURN public.owner_university_community_feed(uid,p_sort)||jsonb_build_object('canContribute',verified);
END $$;
REVOKE ALL ON FUNCTION public.owner_university_community_action(text,text,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.owner_university_community_action(text,text,text,uuid) TO authenticated;