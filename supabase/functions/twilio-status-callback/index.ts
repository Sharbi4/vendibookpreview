// Twilio StatusCallback webhook — updates both existing SMS logs with delivery state.
// The public callback URL fallback matches the inbound webhook: the runtime's
// internal request URL is not necessarily the URL Twilio signed.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { verifyTwilioSignature } from '../_shared/twilioSignature.ts';

const TWILIO_AUTH_TOKEN = Deno.env.get('TWILIO_AUTH_TOKEN') ?? '';
const DELIVERY_STATUSES = new Set(['queued', 'sending', 'sent', 'delivered', 'undelivered', 'failed', 'canceled']);

Deno.serve(async (req) => {
  try {
    const form = await req.formData();
    const params: Record<string, string> = {};
    for (const [key, value] of form.entries()) params[key] = String(value);

    const signature = req.headers.get('X-Twilio-Signature') ?? '';
    const publicUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/twilio-status-callback`;
    const valid = (await verifyTwilioSignature(TWILIO_AUTH_TOKEN, req.url, params, signature))
      || (req.url !== publicUrl && (await verifyTwilioSignature(TWILIO_AUTH_TOKEN, publicUrl, params, signature)));
    if (!valid) {
      console.warn('twilio-status-callback: invalid signature');
      return new Response('invalid signature', { status: 403 });
    }

    const sid = params.MessageSid ?? '';
    const status = (params.MessageStatus ?? '').toLowerCase();
    if (!/^SM[0-9a-f]{32}$/i.test(sid)) return new Response('missing or invalid sid', { status: 400 });
    if (!DELIVERY_STATUSES.has(status)) return new Response('unsupported status', { status: 400 });

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );
    const errorCode = params.ErrorCode || null;
    const failureReason = errorCode ? `twilio_${errorCode}` : null;
    const legacyStatus = status === 'undelivered' || status === 'failed' ? 'delivery_failed' : status;

    const [{ error: legacyError }, { error: modernError }] = await Promise.all([
      supabase.from('sms_send_log').update({ status: legacyStatus, error_message: failureReason }).eq('twilio_message_sid', sid),
      supabase.from('sms_message_log_v2').update({
        delivery_status: status,
        failure_reason: failureReason,
        updated_at: new Date().toISOString(),
      }).eq('provider_message_sid', sid),
    ]);
    if (legacyError) throw legacyError;
    if (modernError) throw modernError;

    console.log('twilio status callback accepted', { sid, status, errorCode });
    return new Response('ok', { headers: { 'Content-Type': 'text/plain' } });
  } catch (error) {
    console.error('twilio-status-callback error:', error instanceof Error ? error.message : 'unknown');
    return new Response('error', { status: 500 });
  }
});
