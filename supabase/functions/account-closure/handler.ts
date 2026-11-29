import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { sameAccountEmail, validateClosureInput } from './validation.ts';

type EmailPayload = { templateName: string; recipientEmail: string; idempotencyKey: string; templateData: Record<string, unknown> };
export interface ClosureDependencies {
  userClient: (authorization: string) => SupabaseClient;
  admin: SupabaseClient;
  verifyCode: (email: string, code: string) => Promise<{ data: { user: { id: string } | null }; error: unknown }>;
  sendEmail: (payload: EmailPayload) => Promise<{ data: Record<string, unknown> | null; error: unknown }>;
  sendSms: (input: { recipientPhone: string; userId: string; category: 'verification'; templateId: string; businessPurpose: string; body: string; idempotencyKey: string }) => Promise<{ ok: boolean }>;
  cors: Record<string, string>;
}
export function createClosureHandler(deps: ClosureDependencies) {
  const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...deps.cors, 'Content-Type': 'application/json' } });
  return async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: deps.cors });
    if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
    try {
      const authorization = req.headers.get('Authorization');
      if (!authorization) return reply({ error: 'Sign in to manage your account.' }, 401);
      const client = deps.userClient(authorization);
      const { data: { user }, error: authError } = await client.auth.getUser();
      if (authError || !user) return reply({ error: 'Sign in to manage your account.' }, 401);
      let input;
      try { input = validateClosureInput(await req.json()); }
      catch (error) { return reply({ error: error instanceof Error ? error.message : 'Invalid request.' }, 400); }
      const { data: preferences, error: prefError } = await deps.admin.from('sms_preferences')
        .select('phone_e164').eq('user_id', user.id).eq('transactional_status', 'opted_in').not('phone_verified_at', 'is', null).limit(1).maybeSingle();
      const phone = !prefError && typeof preferences?.phone_e164 === 'string' ? preferences.phone_e164 : null;
      if (input.action === 'options') return reply({ smsAvailable: !!phone, maskedPhone: phone ? `••• ••• ${phone.slice(-4)}` : null });
      if (!sameAccountEmail(input.email, user.email)) return reply({ error: 'Enter the email registered to your signed-in account.' }, 400);

      if (input.action === 'start') {
        if (input.channel === 'sms' && !phone) return reply({ error: 'Text verification needs a verified phone with text consent. Please use email.' }, 400);
        const { data: requestId, error: startError } = await deps.admin.rpc('start_account_closure_request', {
          p_user_id: user.id, p_email: input.email, p_phone: input.channel === 'sms' ? phone : null,
          p_channel: input.channel, p_reason: input.reason, p_comments: input.comments,
        });
        if (startError || !requestId) return reply({ error: startError?.message || 'Could not save your closure request. Nothing has closed.' }, startError?.message?.includes('minute') || startError?.message?.includes('hour') ? 429 : 503);
        // Private feedback is saved before sending verification or internal notifications.
        const { error: ticketError } = await deps.admin.from('support_tickets').insert({
          user_id: user.id, feature_area: 'other', category: 'contact_form', priority: 'normal', source: 'in_app',
          title: 'Account closure feedback', description: `Reason: ${input.reason}\nComments: ${input.comments || '(None)'}\nVerification pending. Account is not yet closed.`,
          reply_email: input.email, customer_email: input.email, submission_channel: 'account_closure',
          page_url: '/dashboard/account', request_id: `account-closure-${requestId}`,
        });
        if (ticketError) return reply({ error: 'Could not save your feedback. Nothing has closed; try again in a minute.' }, 503);
        // Hosted Auth creates and verifies the one-use code. Never store or log it.
        const { data: link, error: linkError } = await deps.admin.auth.admin.generateLink({ type: 'magiclink', email: input.email });
        const code = link?.properties?.email_otp;
        if (linkError || !code || link.user?.id !== user.id) return reply({ error: 'Verification is unavailable. Nothing has closed; try again later.' }, 503);
        let sent = false;
        if (input.channel === 'sms' && phone) {
          const result = await deps.sendSms({ recipientPhone: phone, userId: user.id, category: 'verification',
            templateId: 'account-closure-verification', businessPurpose: 'Requested account closure verification', idempotencyKey: String(requestId),
            body: `Vendibook: Your account closure code is ${code}. Enter it in Vendibook only if you want to close your account. Expires in 10 minutes. Never share it. Reply STOP to opt out, HELP for help. Msg & data rates may apply.` });
          sent = result.ok;
        } else {
          const result = await deps.sendEmail({ templateName: 'generic-notice', recipientEmail: input.email, idempotencyKey: `closure-code-${requestId}`,
            templateData: { subject: 'Confirm your Vendibook account closure', heading: 'Are you sure you want to go?',
              paragraphs: [`Your account closure verification code is ${code}.`, 'Return to the account closure popup and enter this code to confirm closure. It expires in 10 minutes. Do not share it.', 'If you did not request this, ignore this email. Your account remains open.'] } });
          sent = !result.error && result.data?.sent === true;
        }
        if (!sent) return reply({ error: 'Your verification message could not be sent. Nothing has closed. Try email or contact support@updates.vendibook.com.' }, 502);
        await deps.sendEmail({ templateName: 'generic-notice', recipientEmail: 'support@updates.vendibook.com', idempotencyKey: `closure-feedback-${requestId}`,
          templateData: { subject: 'Account closure feedback — verification pending', heading: 'Account closure requested',
            paragraphs: [`Account: ${input.email}`, `Reason: ${input.reason}`, `Comments: ${input.comments || '(None)'}`, 'Saved privately. Closure requires verification and existing transaction/billing checks.'] } });
        return reply({ sent: true, channel: input.channel, expiresInSeconds: 600 });
      }

      const { data: request, error: attemptError } = await deps.admin.rpc('claim_account_closure_attempt', { p_user_id: user.id });
      if (attemptError || !request) return reply({ error: attemptError?.message || 'Request a new verification code.' }, 400);
      if (!sameAccountEmail(input.email, request.email)) return reply({ error: 'Account email changed. Request a new code.' }, 400);
      const { data: verified, error: verifyError } = await deps.verifyCode(input.email, input.code);
      if (verifyError || verified.user?.id !== user.id) return reply({ error: 'Incorrect or expired code. Nothing has closed.' }, 400);
      const { data: proof, error: proofError } = await deps.admin.from('account_closure_requests').update({ verified_at: new Date().toISOString() })
        .eq('user_id', user.id).eq('request_id', request.request_id).is('consumed_at', null).select('request_id').maybeSingle();
      if (proofError || !proof) return reply({ error: 'Verification request changed. Request a new code.' }, 409);
      const { data: result, error: closureError } = await client.rpc('close_my_account', { confirmation: 'CLOSE' });
      if (closureError) return reply({ error: 'Your account could not be closed. Nothing has closed; contact support@updates.vendibook.com.' }, 503);
      if (!result?.closed) return reply({ closed: false, error: result?.message || 'Resolve outstanding account activity before closing.', href: result?.href }, 409);
      // Closure is already committed. A receipt failure must never falsely report closure failure.
      let confirmationSent = false;
      try {
        const receipt = await deps.sendEmail({ templateName: 'generic-notice', recipientEmail: input.email, idempotencyKey: `closure-complete-${request.request_id}`,
          templateData: { subject: 'Your Vendibook account is closed', heading: 'Your account is closed', paragraphs: ['Your account closure was verified and completed. Your listings are no longer available.', 'Required transaction, tax, legal and dispute records are retained. For help, contact support@updates.vendibook.com.'] } });
        confirmationSent = !receipt.error && receipt.data?.sent === true;
        await deps.admin.from('support_tickets').update({ description: `Account closure completed after verification.\nReason: ${request.reason}\nComments: ${request.comments || '(None)'}`, status: 'resolved', resolved_at: new Date().toISOString() }).eq('request_id', `account-closure-${request.request_id}`);
      } catch { /* Closure is committed even if a secondary notice fails. */ }
      return reply({ closed: true, confirmationSent });
    } catch {
      return reply({ error: 'Account closure is temporarily unavailable. Please check your account before trying again or contact support@updates.vendibook.com.' }, 503);
    }
  };
}