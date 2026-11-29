CREATE FUNCTION public.owner_university_safe_body(p_body text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT NOT (normalize(coalesce(p_body,''),NFKC) ~* $rx$(https?://|www\.|mailto:|tel:|sms:|[a-z0-9._%+-]+[[:space:]]*@[[:space:]]*[a-z0-9.-]+|[a-z0-9._%+-]+[[:space:]]*(\(at\)|\[at\]| at )[[:space:]]*[a-z0-9.-]+|[a-z0-9-]+\.[a-z]{2,24}(/|\y)|([+]?1[ .-]*)?\(?[0-9]{3}\)?[ .-]*[0-9]{3}[ .-]*[0-9]{4}|[0-9][0-9 .-]{12,}[0-9]|\y(whats[ ]?app|telegram|signal|wechat|cash[ ]?app|zelle|venmo|paypal[.]me|western[ ]?union|money[ ]?gram|gift[ ]?cards?)\y|\y(dm me|text me|call me|pay me|wire transfer|bank account|routing number|credit card number|send (a )?deposit|off.platform|kill you|hurt you|death threat|racial slur|nudes|porn|rape)\y|<[^>]+>)$rx$) $$;
REVOKE ALL ON FUNCTION public.owner_university_safe_body(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.owner_university_safe_body(text) TO authenticated,service_role;
CREATE FUNCTION public.owner_university_author_label(p_user_id uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT coalesce((SELECT CASE WHEN first_name ~ '^[[:alpha:] ''-]{1,60}$' AND public.owner_university_safe_body(first_name) THEN split_part(trim(first_name),' ',1)||CASE WHEN last_name ~ '^[[:alpha:] ''-]{1,60}$' THEN ' '||left(trim(last_name),1)||'.' ELSE '' END ELSE 'Member' END FROM public.profiles WHERE id=p_user_id),'Member') $$;
REVOKE ALL ON FUNCTION public.owner_university_author_label(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.owner_university_author_label(uuid) TO service_role;
CREATE FUNCTION public.owner_university_community_feed(p_user_id uuid,p_sort text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH participants AS (
 SELECT id AS post_id,author_id FROM public.owner_university_posts WHERE moderation_status='approved' AND created_at>=now()-interval '7 days' AND public.owner_university_account_active(author_id)
 UNION SELECT post_id,author_id FROM public.owner_university_comments WHERE moderation_status='approved' AND created_at>=now()-interval '7 days' AND public.owner_university_account_active(author_id)
 ), scores AS (SELECT post_id,count(*) AS score FROM participants GROUP BY post_id), selected AS (
 SELECT p.*,coalesce(s.score,0) AS score FROM public.owner_university_posts p LEFT JOIN scores s ON s.post_id=p.id
 WHERE p.moderation_status='approved' AND public.owner_university_account_active(p.author_id)
 ORDER BY CASE WHEN p_sort='trending' THEN coalesce(s.score,0) ELSE 0 END DESC,p.created_at DESC,p.id LIMIT 30
 ), rendered AS (
 SELECT p.created_at,p.id,p.score,jsonb_build_object('id',p.id,'body',p.body,'authorLabel',public.owner_university_author_label(p.author_id),'createdAt',p.created_at,'comments',coalesce((
 SELECT jsonb_agg(jsonb_build_object('id',c.id,'body',c.body,'authorLabel',public.owner_university_author_label(c.author_id),'createdAt',c.created_at) ORDER BY c.created_at,c.id)
 FROM (SELECT * FROM public.owner_university_comments WHERE post_id=p.id AND moderation_status='approved' AND public.owner_university_account_active(author_id) ORDER BY created_at DESC,id LIMIT 10) c
 ),'[]'::jsonb)) AS post FROM selected p
 ) SELECT jsonb_build_object('joined',EXISTS(SELECT 1 FROM public.owner_university_memberships WHERE user_id=p_user_id),'posts',coalesce((SELECT jsonb_agg(post ORDER BY CASE WHEN p_sort='trending' THEN score ELSE 0 END DESC,created_at DESC,id) FROM rendered),'[]'::jsonb))
$$;
REVOKE ALL ON FUNCTION public.owner_university_community_feed(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.owner_university_community_feed(uuid,text) TO service_role;