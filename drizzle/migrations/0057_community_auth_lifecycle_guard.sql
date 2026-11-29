CREATE OR REPLACE FUNCTION public.owner_university_account_active(p_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id=p_user_id AND NOT coalesce(account_suspended,false))
 AND NOT EXISTS(SELECT 1 FROM public.account_closures WHERE user_id=p_user_id)
 AND EXISTS(SELECT 1 FROM auth.users WHERE id=p_user_id AND NOT coalesce(is_anonymous,false) AND (banned_until IS NULL OR banned_until<=now()))
$$;
REVOKE ALL ON FUNCTION public.owner_university_account_active(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.owner_university_account_active(uuid) TO authenticated,service_role;