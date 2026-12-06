CREATE OR REPLACE FUNCTION public.notify_admin_profile_created()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM net.http_post(
    url := 'https://nbrehbwfsmedbelzntqs.supabase.co/functions/v1/send-admin-notification',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret', public.internal_cron_secret()),
    body := jsonb_build_object('type','new_user','data', jsonb_build_object(
      'email', NEW.email,'full_name', NEW.full_name,'first_name', NEW.first_name,
      'last_name', NEW.last_name,'phone_number', NEW.phone_number,'user_id', NEW.id::text))
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$function$;