-- Owner 2026-12-19: messaging is person to person; phone numbers and email addresses may be shared.
DROP TRIGGER IF EXISTS a_hide_contact_details ON public.conversation_messages;
DROP TRIGGER IF EXISTS a_hide_contact_details ON public.booking_messages;
DROP TRIGGER IF EXISTS guest_message_contact_guard ON public.listing_leads;
DROP TRIGGER IF EXISTS trg_offers_block_contact_info ON public.offers;
DROP FUNCTION IF EXISTS public.hide_message_contact_details();
DROP FUNCTION IF EXISTS public.guard_guest_message_contact();
DROP FUNCTION IF EXISTS public.guard_offer_message_contact();

CREATE OR REPLACE FUNCTION public.message_content_problem(body text, is_new boolean)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
declare compact text := public.message_normalize(body); lower_body text := lower(normalize(coalesce(body,''), NFKC));
  link_body text; has_link boolean;
begin
  -- Phone numbers and email addresses are allowed. An email address is not a link.
  link_body := regexp_replace(lower_body, '[a-z0-9._%+-]+@[a-z0-9-]+([.][a-z0-9-]+)+', ' ', 'g');
  has_link := link_body ~ '(https?[: ]|www[.]|[a-z0-9][.](com|net|org|ee|io|co|app|test|xyz|click)([^a-z]|$))';
  if compact ~ '(treevendibook|vendibookverify|vendibookverification)' then
    return 'For your safety, payment and account verification links cannot be sent in chat. Use your dashboard.';
  end if;
  if link_body ~ '(^|[^a-z0-9])(tr[.]ee|bit[.]ly|tinyurl[.]com|t[.]co|shorturl[.]at|cutt[.]ly|rb[.]gy|rebrand[.]ly)([^a-z0-9]|$)' then
    return 'Shortened links are not allowed in messages. Share the full destination address instead.';
  end if;
  if compact ~ '(send|enter|provide|confirm|submit|share).{0,30}(cardnumber|carddetails|creditcard|debitcard|password|verificationcode|securitycode|onetimecode)'
     or compact ~ '(verificationfee|activationfee|paymentrequiredtoreceive|paytoreceive)'
     or (has_link and compact ~ '(verify.{0,20}account|account.{0,20}verif|create.{0,20}paypal|paypal.{0,20}signup|claim.{0,20}payment|release.{0,20}(funds|payment)|account.{0,20}suspend)') then
    return 'For your safety, requests for credentials, card details, or external account verification are not allowed in chat.';
  end if;
  if compact ~ '(tr[e3][e3]|bitly|tinyurlcom|cuttly|rbgy)(vendibook|verify|payment)' then
    return 'Suspicious shortened links are not allowed in messages.';
  end if;
  if is_new and (has_link or compact ~ '(paypalm[e3]|cashapp|venmo).{0,30}(pay|send|deposit)') then
    return 'New accounts cannot send external links or payment requests yet. Discuss the listing here and use checkout for payments.';
  end if;
  return null;
end $function$;

CREATE OR REPLACE FUNCTION public.reserve_managed_relay(p_message uuid, p_body text, p_review_label text, p_reviewer uuid DEFAULT NULL::uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare m public.managed_inquiry_messages; t public.managed_inquiries;
begin
 select * into m from public.managed_inquiry_messages where id=p_message for update;
 if not found then raise exception 'Message not found'; end if;
 select * into t from public.managed_inquiries where id=m.inquiry_id;
 if t.closed_at is not null then raise exception 'Conversation closed'; end if;
 if m.sent_at is not null then return jsonb_build_object('status','already_sent','email_id',m.provider_email_id); end if;
 if m.send_started_at is not null then return jsonb_build_object('status','send_in_progress','started_at',m.send_started_at); end if;
 if p_body is null or p_review_label is null or length(trim(p_body)) not between 1 and 5000 or length(trim(p_review_label)) not between 1 and 200 then raise exception 'Reviewed message and reviewer required'; end if;
 -- Contact details are allowed; only scam content (credential requests, fake verification, shortened links) stops delivery.
 if public.message_content_problem(p_body,false) is not null then raise exception 'Remove unsafe content before release'; end if;
 if p_reviewer is not null and not public.is_admin(p_reviewer) then raise exception 'Admin required'; end if;
 update public.managed_inquiry_messages set released_body=trim(p_body),reviewed_by=p_reviewer,reviewed_at=now(),review_label=p_review_label,send_started_at=now() where id=m.id;
 return jsonb_build_object('status','reserved','message_id',m.id,'inquiry_id',m.inquiry_id);
end $function$;