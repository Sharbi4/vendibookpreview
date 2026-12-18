CREATE OR REPLACE FUNCTION public.hide_message_contact_details()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  email_re constant text := '[a-z0-9._%+-]+\s*@\s*[a-z0-9-]+(?:\.[a-z0-9-]+)+';
  obf_re   constant text := '[a-z0-9._%+-]+\s*(?:\(at\)|\[at\])\s*[a-z0-9-]+\s*(?:\(dot\)|\[dot\])\s*[a-z]{2,}';
  phone_re constant text := '(?<![0-9])(?:\+[0-9]{1,3}[\s.-]?|1[\s.-]?)?(?:\([0-9]{3}\)|[0-9]{3})[\s.-]?[0-9]{3}[\s.-]?[0-9]{4}(?![0-9])';
BEGIN
  -- Owner 2026-12-17: messages always go through; contact details are hidden, not refused or held.
  IF new.message IS NULL OR public.is_admin(new.sender_id) THEN
    RETURN new;
  END IF;
  new.message := regexp_replace(new.message, email_re, '[contact removed]', 'gi');
  new.message := regexp_replace(new.message, obf_re, '[contact removed]', 'gi');
  new.message := regexp_replace(new.message, phone_re, '[contact removed]', 'g');
  RETURN new;
END
$function$;