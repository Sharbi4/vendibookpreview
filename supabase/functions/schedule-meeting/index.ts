import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts';
import { getCaller } from '../_shared/callerGuard.ts';
import { checkRateLimit, clientIp } from '../_shared/rateLimit.ts';
import { followUpDueAt, formatEt } from '../_shared/followUpWindow.ts';
import { normalizeNanpToE164 } from '../_shared/smsConsent.ts';
import { CALENDAR_NOTIFICATION_EMAIL, validateMeetingRequest } from './validation.ts';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const body = await req.json().catch(() => ({}));
    const parsed = validateMeetingRequest(body);
    if ('error' in parsed) return json({ error: parsed.error }, 400);
    const data = parsed.data;
    const caller = await getCaller(req);
    const phoneE164 = normalizeNanpToE164(data.phone);

    const [ipOk, contactOk] = await Promise.all([
      checkRateLimit('meeting_request_ip', clientIp(req), 6, 60),
      checkRateLimit('meeting_request_contact', (phoneE164 || data.email).toLowerCase(), 3, 24 * 60),
    ]);
    if (!ipOk || !contactOk) return json({ error: 'We already have your recent meeting request. Please call or text (866) 690-6227 if you need to change it.' }, 429);

    const now = new Date();
    const due = followUpDueAt(now);
    const dueLabel = formatEt(due);
    const svc = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
      auth: { persistSession: false },
    });

    const requestedTime = `${data.preferredDate} at ${data.preferredTime} (${data.timeZone})`;
    const contactLines = [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone: ${data.phone}`,
      `Topic: ${data.topic}`,
      `Requested time: ${requestedTime}`,
      caller ? `Signed-in member: ${caller.id}` : 'Guest (not signed in)',
    ];
    const description = [
      'Customer requested a 30-minute Customer Success Meeting. This is a requested time, not a confirmed appointment.',
      '',
      data.details || '(No additional details given.)',
      '',
      ...contactLines,
      data.pageUrl && `Page: ${data.pageUrl}`,
    ].filter(Boolean).join('\n');

    // Persist first. No notification is sent if the customer's request cannot be saved.
    const { data: ticket, error: insertError } = await svc.from('support_tickets').insert({
      user_id: caller?.id ?? null,
      feature_area: 'other',
      category: 'contact_form',
      priority: 'high',
      source: 'in_app',
      title: `Meeting request: ${data.name} — ${data.preferredDate} ${data.preferredTime}`.slice(0, 200),
      description: description.slice(0, 5000),
      reply_email: data.email,
      customer_email: data.email,
      customer_name: data.name,
      callback_phone_e164: phoneE164,
      callback_phone_display: data.phone,
      callback_phone_country: phoneE164 ? 'US' : null,
      callback_phone_source: 'customer_entered',
      submission_channel: data.source,
      first_response_due_at: due.toISOString(),
      page_url: data.pageUrl || req.headers.get('referer')?.slice(0, 300) || null,
      browser_info: req.headers.get('user-agent')?.slice(0, 300) ?? null,
      request_id: `meeting-${crypto.randomUUID()}`,
    }).select('id, reference_code').single();
    if (insertError || !ticket) throw new Error(`ticket insert failed: ${insertError?.message ?? 'unknown'}`);

    const adminLink = `/admin/support?ticket=${ticket.id}`;
    try {
      const { data: admins } = await svc.from('user_roles').select('user_id').eq('role', 'admin');
      if (admins?.length) {
        await svc.from('notifications').insert(admins.map((admin: { user_id: string }) => ({
          user_id: admin.user_id,
          type: 'support_ticket',
          title: `New meeting request — ${ticket.reference_code}`,
          message: `${data.name}: ${requestedTime}`.slice(0, 200),
          link: adminLink,
        })));
      }
    } catch (error) {
      console.error('[schedule-meeting] admin notification failed', error);
    }

    const { data: emailResult, error: emailError } = await invokeTransactionalEmail({
      templateName: 'generic-notice',
      recipientEmail: CALENDAR_NOTIFICATION_EMAIL,
      idempotencyKey: `meeting-calendar-${ticket.id}`,
      templateData: {
        subject: `Meeting request: ${data.name} — ${data.preferredDate} (${ticket.reference_code})`,
        kicker: 'Contact page · meeting request',
        heading: 'New 30-minute meeting request',
        paragraphs: [data.details || '(No additional details given.)', 'Please confirm or propose another time directly with the customer. The requested time is not automatically booked.'],
        details: [
          { label: 'Customer', value: data.name },
          { label: 'Email', value: data.email },
          { label: 'Phone', value: data.phone },
          { label: 'Topic', value: data.topic },
          { label: 'Requested time', value: requestedTime },
          { label: 'Reference', value: ticket.reference_code },
        ],
        ctaLabel: `Open ticket ${ticket.reference_code}`,
        ctaUrl: `https://vendibook.com${adminLink}`,
      },
      metadata: { support_ticket_id: ticket.id, source: data.source },
    });
    const notificationSent = !emailError && emailResult?.success === true;
    await svc.from('support_tickets').update({
      forwarding_status: notificationSent ? 'sent' : 'failed',
      forwarding_last_error: notificationSent ? null : 'Calendar inbox notification was not accepted; request remains saved for admin follow-up.',
      forwarded_at: notificationSent ? new Date().toISOString() : null,
    }).eq('id', ticket.id);
    if (!notificationSent) {
      console.error('[schedule-meeting] calendar notification failed', { ticketId: ticket.id, message: emailError?.message ?? 'not accepted' });
    }

    return json({
      success: true,
      reference_code: ticket.reference_code,
      follow_up_by: dueLabel,
      notification_sent: notificationSent,
    });
  } catch (error) {
    console.error('[schedule-meeting] error', error);
    return json({ error: "We couldn't save your meeting request. Please try again or call (866) 690-6227." }, 500);
  }
});
