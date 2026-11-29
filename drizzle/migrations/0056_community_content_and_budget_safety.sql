ALTER TABLE public.owner_university_posts ADD CONSTRAINT owner_university_post_approved_safe CHECK(moderation_status<>'approved' OR public.owner_university_safe_body(body));
ALTER TABLE public.owner_university_comments ADD CONSTRAINT owner_university_comment_approved_safe CHECK(moderation_status<>'approved' OR public.owner_university_safe_body(body));
REVOKE ALL ON public.owner_event_usage FROM PUBLIC,anon,authenticated;
GRANT ALL ON public.owner_event_usage TO service_role;