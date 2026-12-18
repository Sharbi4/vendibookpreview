// marketing-resend-webhook — receives Resend delivery events (Svix-signed).
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { ingestSupportEmail, supportRoute, verifyResendSignature } from '../_shared/supportInbox.ts';
import { ingestRelayReply } from '../_shared/relayInbox.ts';
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts';
import { adminAlertEmails, adminNoticeKey } from '../_shared/adminRecipients.ts';

const corsHeaders = { "Access-Control-Allow-Origin": "*" };

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  try {
    const raw = await req.text();
    const secret = Deno.env.get("RESEND_WEBHOOK_SECRET");
    const svixId = req.headers.get("svix-id") ?? "";
    const svixTs = req.headers.get("svix-timestamp") ?? "";
    const svixSig = req.headers.get("svix-signature") ?? "";
    if (!secret) {
      console.error("RESEND_WEBHOOK_SECRET not configured");
      return new Response("server not configured", { status: 500 });
    }
    if (!svixId || !svixTs || !svixSig) {
      return new Response("missing svix headers", { status: 400 });
    }
    const ok = await verifyResendSignature(secret, svixId, svixTs, raw, svixSig);
    if (!ok) {
      return new Response("invalid signature", { status: 401 });
    }

    const payload = JSON.parse(raw);
    const url = Deno.env.get('SUPABASE_URL');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !serviceKey) return new Response('server not configured', { status: 503 });
    const supabase = createClient(url, serviceKey);

    const type: string = payload.type ?? "";
    const data = payload.data ?? {};
    if (type === 'email.received') {
      const route = supportRoute(data.to, data.cc);
      if (route === 'ignore') return new Response('ignored', { status: 200 });
      if (typeof data.email_id !== 'string' || !/^[0-9a-f-]{36}$/i.test(data.email_id)) return new Response('invalid email id', { status: 400 });
      // The existing Vendibook server key belongs to the team that owns the
      // verified updates.vendibook.com domain. It is already used by the
      // established Resend senders; never expose or log it.
      const apiKey = Deno.env.get('RESEND_API_KEY');
      if (!apiKey) return new Response('receiving not configured', { status: 503 });
      const received = await fetch(`https://api.resend.com/emails/receiving/${data.email_id}`, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!received.ok) {
        const details = await received.text();
        console.error(`Private received-email lookup failed [${received.status}]: ${details.slice(0, 300)}`);
        return new Response('received email unavailable', { status: 502 });
      }
      const email = await received.json();
      if (email.id !== data.email_id) return new Response('received email mismatch', { status: 502 });
      if (route === 'relay') {
        // A reply to a conversation email goes straight to the other participant; nobody reviews it first.
        const outcome = await ingestRelayReply(supabase, email);
        if (outcome.status === 'undeliverable') {
          console.error(`Conversation email reply not delivered: ${outcome.reason}`);
          await Promise.all(adminAlertEmails().map(to => invokeTransactionalEmail({
            templateName: 'generic-notice', recipientEmail: to,
            idempotencyKey: adminNoticeKey(`relay-reply:${data.email_id}`, to),
            templateData: { heading: 'An email reply could not be delivered', paragraphs: ['Someone replied by email to a listing conversation, but the reply could not be added to it automatically.', `Reason: ${outcome.reason.replace(/_/g, ' ')}. The original email is in the receiving inbox.`] },
          })));
        }
        return new Response('ok', { status: 200 });
      }
      await ingestSupportEmail(supabase, email);
      return new Response('ok', { status: 200 });
    }
    const recipient: string | undefined = Array.isArray(data.to) ? data.to[0] : data.to;
    // Resend may send tags as an array of {name,value} OR as a plain object map {key: value}.
    // Normalize to an array of {name,value} so .some() always works.
    const rawTags = data.tags;
    const tags: Array<{ name: string; value: string }> = Array.isArray(rawTags)
      ? rawTags
      : rawTags && typeof rawTags === "object"
        ? Object.entries(rawTags).map(([name, value]) => ({ name, value: String(value) }))
        : [];
    const isMarketing = tags.some((t) => t?.name === "type" && (t?.value === "marketing" || t?.value === "marketing_test"));
    if (!isMarketing) return new Response("ignored", { status: 200 });

    const map: Record<string, string> = {
      "email.delivered": "delivered",
      "email.opened": "opened",
      "email.clicked": "clicked",
      "email.bounced": "bounced",
      "email.complained": "complained",
    };
    const eventType = map[type];
    if (!eventType) return new Response("ok", { status: 200 });

    await supabase.from("email_events").insert({
      recipient_email: recipient,
      event_type: eventType,
      metadata: { resend_event: type, resend_data: data },
    });

    if (recipient && (eventType === "bounced" || eventType === "complained")) {
      const lower = recipient.toLowerCase();
      await supabase.from("email_unsubscribes").upsert(
        { email: lower, reason: eventType, unsubscribed_at: new Date().toISOString() },
        { onConflict: "email" }
      );
      // A hard bounce / spam complaint must also block essential email,
      // otherwise the address keeps receiving receipts it can never deliver.
      await supabase.from("suppressed_emails").upsert(
        { email: lower, reason: eventType === "bounced" ? "bounce" : "complaint", scope: "all" },
        { onConflict: "email" }
      );
    }
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("webhook error", { message: e instanceof SyntaxError ? 'invalid JSON' : 'private intake or delivery processing failed' });
    return new Response("error", { status: 500 });
  }
});
