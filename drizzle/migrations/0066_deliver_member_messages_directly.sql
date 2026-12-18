-- Owner 2026-12-17: members message each other directly; nothing waits for Vendibook.
DROP TRIGGER IF EXISTS a_hold_for_relay ON public.conversation_messages;
DROP TRIGGER IF EXISTS a_hold_for_relay ON public.booking_messages;
DROP TRIGGER IF EXISTS z_alert_support_held ON public.conversation_messages;
DROP TRIGGER IF EXISTS z_alert_support_held ON public.booking_messages;

CREATE OR REPLACE FUNCTION public.hold_member_message_for_relay()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  -- Retired: member messages are never held.
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.managed_message_queue_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
 new.held:=true;
 new.hold_reason:=null;
 new.recipient_role:=coalesce(new.recipient_role,case when new.sender_role='seller' then 'guest' else 'seller' end);
 return new;
end $function$;