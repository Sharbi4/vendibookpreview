CREATE TABLE public.blocked_email_domains (
  domain text PRIMARY KEY CHECK (domain = lower(domain) AND domain <> ''),
  reason text NOT NULL DEFAULT 'disposable',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.blocked_email_domains TO service_role;
ALTER TABLE public.blocked_email_domains ENABLE ROW LEVEL SECURITY;

INSERT INTO public.blocked_email_domains (domain) VALUES
 ('mail.tm'),('mail.gw'),('bugfoo.com'),('karenkey.com'),('punkproof.com'),('powerscrews.com'),('exelica.com'),('fexpost.com'),('fexbox.org'),('rhyta.com'),
 ('mailinator.com'),('mailinator.net'),('guerrillamail.com'),('guerrillamail.net'),('guerrillamail.org'),('guerrillamail.biz'),('guerrillamail.de'),('guerrillamailblock.com'),
 ('sharklasers.com'),('grr.la'),('pokemail.net'),('spam4.me'),('10minutemail.com'),('10minutemail.net'),('10minemail.com'),('temp-mail.org'),('temp-mail.io'),('tempmail.com'),
 ('tempmail.net'),('tempmailo.com'),('tempail.com'),('tempr.email'),('tempinbox.com'),('tmpmail.org'),('tmpmail.net'),('tmail.ws'),('yopmail.com'),('yopmail.net'),('yopmail.fr'),
 ('trashmail.com'),('trashmail.net'),('throwawaymail.com'),('getnada.com'),('nada.email'),('maildrop.cc'),('dispostable.com'),('fakeinbox.com'),('fakemail.net'),('emailfake.com'),
 ('generator.email'),('mailnesia.com'),('mintemail.com'),('mohmal.com'),('emailondeck.com'),('discard.email'),('moakt.com'),('mytemp.email'),('burnermail.io'),('inboxkitten.com'),
 ('1secmail.com'),('1secmail.org'),('1secmail.net'),('mailcatch.com'),('mailsac.com'),('harakirimail.com'),('getairmail.com'),('mail7.io'),('minuteinbox.com'),('luxusmail.org'),
 ('spamgourmet.com'),('mailpoof.com'),('dropmail.me'),('emltmp.com'),('internetkeno.com'),('guerrillamail.info'),('tempmailaddress.com'),('throwaway.email'),('temp-mail.com');

CREATE OR REPLACE FUNCTION public.is_blocked_signup_email(p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.blocked_email_domains d
    WHERE split_part(lower(trim(coalesce(p_email, ''))), '@', 2) = d.domain
       OR split_part(lower(trim(coalesce(p_email, ''))), '@', 2) LIKE '%.' || d.domain
  );
$$;
REVOKE ALL ON FUNCTION public.is_blocked_signup_email(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_blocked_signup_email(text) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  base_username TEXT;
  generated_username TEXT;
  username_exists BOOLEAN;
  suffix INTEGER;
  v_first_name TEXT;
  v_last_name TEXT;
  v_full_name TEXT;
  v_role_text TEXT;
  v_role public.app_role;
BEGIN
  -- Temporary / throwaway email services cannot open an account.
  IF public.is_blocked_signup_email(NEW.email) THEN
    RAISE EXCEPTION 'Temporary or disposable email addresses are not allowed'
      USING ERRCODE = 'P0001';
  END IF;

  v_first_name := COALESCE(NEW.raw_user_meta_data ->> 'first_name', '');
  v_last_name := COALESCE(NEW.raw_user_meta_data ->> 'last_name', '');

  IF v_first_name != '' OR v_last_name != '' THEN
    v_full_name := TRIM(CONCAT(v_first_name, ' ', v_last_name));
  ELSE
    v_full_name := COALESCE(NEW.raw_user_meta_data ->> 'full_name', '');
  END IF;

  base_username := COALESCE(
    regexp_replace(lower(v_full_name), '[^a-z0-9_]', '_', 'g'),
    'user'
  );
  base_username := regexp_replace(base_username, '_+', '_', 'g');
  base_username := trim(both '_' from base_username);
  IF length(base_username) < 3 THEN
    base_username := 'user';
  END IF;
  base_username := left(base_username, 20);

  suffix := floor(random() * 9000 + 1000)::INTEGER;
  generated_username := base_username || '_' || suffix::TEXT;
  SELECT EXISTS(SELECT 1 FROM public.profiles WHERE username = generated_username) INTO username_exists;
  WHILE username_exists LOOP
    suffix := floor(random() * 9000 + 1000)::INTEGER;
    generated_username := base_username || '_' || suffix::TEXT;
    SELECT EXISTS(SELECT 1 FROM public.profiles WHERE username = generated_username) INTO username_exists;
  END LOOP;

  INSERT INTO public.profiles (id, email, full_name, first_name, last_name, phone_number, username, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    v_full_name,
    NULLIF(v_first_name, ''),
    NULLIF(v_last_name, ''),
    NULLIF(NEW.raw_user_meta_data ->> 'phone_number', ''),
    generated_username,
    v_full_name
  )
  ON CONFLICT (id) DO NOTHING;

  -- Resolve requested role from user metadata; default to 'host'
  v_role_text := lower(COALESCE(NEW.raw_user_meta_data ->> 'role', 'host'));
  IF v_role_text NOT IN ('host', 'shopper') THEN
    v_role_text := 'host';
  END IF;
  BEGIN
    v_role := v_role_text::public.app_role;
  EXCEPTION WHEN invalid_text_representation THEN
    v_role := 'host'::public.app_role;
  END;

  -- Always ensure a 'host' role exists (host is the default; shopper is additive)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'host'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- If the user explicitly picked a non-host role at signup, add that too
  IF v_role IS DISTINCT FROM 'host'::public.app_role THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, v_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;