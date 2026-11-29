CREATE TABLE public.sms_thread_states (
  phone_e164 text PRIMARY KEY,
  unread boolean NOT NULL DEFAULT true,
  action_needed boolean NOT NULL DEFAULT true,
  last_inbound_at timestamp with time zone,
  last_outbound_at timestamp with time zone,
  last_read_at timestamp with time zone,
  last_read_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.sms_thread_states TO authenticated;
GRANT ALL ON public.sms_thread_states TO service_role;
ALTER TABLE public.sms_thread_states ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read sms thread states"
ON public.sms_thread_states FOR SELECT TO authenticated
USING ((SELECT public.is_admin((SELECT auth.uid()))));

CREATE POLICY closed_account_access
ON public.sms_thread_states AS RESTRICTIVE FOR ALL TO authenticated
USING ((SELECT public.account_access_active()))
WITH CHECK ((SELECT public.account_access_active()));

DROP POLICY IF EXISTS "Users read own sms messages" ON public.sms_message_log_v2;
DROP POLICY IF EXISTS "Users view own sms log" ON public.sms_send_log;

CREATE INDEX IF NOT EXISTS sms_message_log_v2_delivery_reconcile_idx
ON public.sms_message_log_v2 (created_at DESC)
WHERE provider_message_sid IS NOT NULL AND delivery_status IS NULL;

CREATE OR REPLACE FUNCTION public.dispatch_support_text_reconciliation()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
begin
  perform net.http_post(
    url := 'https://nbrehbwfsmedbelzntqs.supabase.co/functions/v1/support-text-sync',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', public.internal_cron_secret()),
    body := '{"mode":"reconcile","lookback_hours":720}'::jsonb
  );
end
$$;

REVOKE EXECUTE ON FUNCTION public.dispatch_support_text_reconciliation() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.dispatch_support_text_reconciliation() TO service_role;

SELECT cron.schedule(
  'support-text-reconciliation',
  '0 * * * *',
  'select public.dispatch_support_text_reconciliation()'
)
WHERE NOT EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'support-text-reconciliation');