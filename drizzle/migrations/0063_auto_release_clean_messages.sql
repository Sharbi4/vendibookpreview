create or replace function public.message_needs_manual_review(body text, has_attachment boolean)
returns boolean language sql immutable set search_path to 'public' as $$
  select has_attachment
    or public.message_content_problem(body, true) is not null
    or lower(coalesce(body,'')) ~ '(https?:|www[.]|[a-z0-9][.](com|net|org|io|co|app|me|ly)([^a-z]|$))'
    or lower(coalesce(body,'')) ~ '(zelle|venmo|cash ?app|cashapp|paypal[.]me|western union|moneygram|wire transfer|crypto|bitcoin|gift ?card|whats ?app|telegram|signal app|wechat|facebook marketplace|text me|call me|my number|my cell|outside (of )?vendibook|off (the )?(site|platform))'
$$;

create or replace function public.hold_member_message_for_relay()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  -- Clean messages from members are delivered immediately; only messages that need a
  -- human look (links, attachments, off-platform payment/contact) are held.
  if auth.uid() is not null and not public.is_admin(auth.uid())
     and public.message_needs_manual_review(new.message, new.attachment_url is not null) then
    new.held_for_relay := true;
  end if;
  return new;
end $$;

create or replace function public.abort_managed_relay(p_message uuid)
returns void language plpgsql security definer set search_path to 'public','pg_temp' as $$
begin
  update public.managed_inquiry_messages
     set send_started_at=null, released_body=null, reviewed_at=null, review_label=null, reviewed_by=null
   where id=p_message and sent_at is null and send_started_at is not null;
end $$;
revoke execute on function public.abort_managed_relay(uuid) from public, anon, authenticated;
grant execute on function public.abort_managed_relay(uuid) to service_role;
revoke execute on function public.message_needs_manual_review(text, boolean) from public, anon;
grant execute on function public.message_needs_manual_review(text, boolean) to authenticated, service_role;

create or replace function public.queue_managed_auto_dispatch()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  if new.sent_at is null and new.send_started_at is null and new.sender_role in ('guest','seller') then
    perform public.invoke_edge_function('managed-inquiries', jsonb_build_object('action','auto_dispatch','message_id',new.id));
  end if;
  return new;
exception when others then
  return new;
end $$;

drop trigger if exists z_managed_auto_dispatch on public.managed_inquiry_messages;
create trigger z_managed_auto_dispatch after insert on public.managed_inquiry_messages
  for each row execute function public.queue_managed_auto_dispatch();