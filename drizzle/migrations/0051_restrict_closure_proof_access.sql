REVOKE ALL ON public.account_closure_requests FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.account_closure_requests TO service_role;