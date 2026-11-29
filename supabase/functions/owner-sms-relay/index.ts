import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { getCaller, isAdminUser } from '../_shared/callerGuard.ts';
import { checkRateLimit } from '../_shared/rateLimit.ts';
import { sendGuardedSms } from '../_shared/smsGuard.ts';
import { getOwnerRelayConfig, recordRelayEvent } from '../_shared/ownerSmsRelay.ts';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, 'Content-Type': 'application/json' },
});

function newCode(): string {
  const value = crypto.getRandomValues(new Uint32Array(1))[0];
  return String(value % 1_000_000).padStart(6, '0');
}

async function codeHash(code: string, nonce: string): Promise<string> {
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  if (!secret) throw new Error('Verification is not configured');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${nonce}:${code}`));
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const caller = await getCaller(req);
  if (!caller || !(await isAdminUser(caller.id))) return json({ error: 'Forbidden' }, 403);

  const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
    auth: { persistSession: false },
  });

  try {
    const body = await req.json().catch(() => ({}));
    const action = typeof body.action === 'string' ? body.action : 'status';
    const config = await getOwnerRelayConfig(db);
    if (!config) return json({ error: 'Owner relay is not configured.' }, 404);

    if (action === 'status') {
      return json({
        enabled: config.enabled,
        verified: config.owner_number_verified,
        owner_last4: config.owner_phone_e164.slice(-4),
        verification_pending: !config.owner_number_verified && !!config.verification_expires_at && new Date(config.verification_expires_at).getTime() > Date.now(),
      });
    }

    if (action === 'send_verification') {
      if (!(await checkRateLimit('owner_relay_verification', caller.id, 3, 60))) return json({ error: 'Too many verification attempts. Try again later.' }, 429);
      const code = newCode();
      const sentAt = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 10 * 60_000).toISOString();
      const hash = await codeHash(code, sentAt);
      const { error } = await db.from('sms_owner_relay_config').update({
        verification_code_hash: hash,
        verification_expires_at: expiresAt,
        verification_attempts: 0,
        verification_sent_at: sentAt,
        updated_by: caller.id,
        updated_at: sentAt,
      }).eq('id', 'default');
      if (error) return json({ error: 'Could not prepare verification.' }, 500);

      const result = await sendGuardedSms({
        recipientPhone: config.owner_phone_e164,
        category: 'verification',
        templateId: 'owner_sms_relay_verification',
        businessPurpose: 'owner_sms_relay_verification',
        body: `Vendibook: Your owner SMS relay verification code is ${code}. It expires in 10 minutes. If you did not request it, ignore this text.`,
        idempotencyKey: `owner-verify-${sentAt}`.slice(0, 80),
      });
      await recordRelayEvent(db, {
        eventType: 'owner_verification',
        status: result.ok ? 'code_sent' : 'code_blocked',
        detail: result.ok ? null : result.reason,
        actorId: caller.id,
      });
      if (!result.ok) {
        await db.from('sms_owner_relay_config').update({ verification_code_hash: null, verification_expires_at: null }).eq('id', 'default');
        return json({ error: `Verification text was not sent (${result.reason}). Relay remains disabled.` }, 422);
      }
      return json({ ok: true, message: 'Verification code sent. It expires in 10 minutes.' });
    }

    if (action === 'verify') {
      const code = typeof body.code === 'string' ? body.code.trim() : '';
      if (!/^\d{6}$/.test(code)) return json({ error: 'Enter the 6-digit verification code.' }, 400);
      if (config.owner_number_verified) return json({ ok: true, verified: true });
      if (!config.verification_code_hash || !config.verification_expires_at || !config.verification_sent_at) return json({ error: 'Request a verification code first.' }, 400);
      if (new Date(config.verification_expires_at).getTime() <= Date.now()) return json({ error: 'That code expired. Request a new one.' }, 410);
      if ((config.verification_attempts ?? 0) >= 5) return json({ error: 'Too many incorrect attempts. Request a new code.' }, 429);

      const candidate = await codeHash(code, config.verification_sent_at);
      if (candidate !== config.verification_code_hash) {
        await db.from('sms_owner_relay_config').update({ verification_attempts: (config.verification_attempts ?? 0) + 1, updated_at: new Date().toISOString() }).eq('id', 'default');
        await recordRelayEvent(db, { eventType: 'owner_verification', status: 'code_rejected', actorId: caller.id });
        return json({ error: 'That code did not match. Nothing was enabled.' }, 400);
      }

      const verifiedAt = new Date().toISOString();
      const { error } = await db.from('sms_owner_relay_config').update({
        owner_number_verified: true,
        verified_at: verifiedAt,
        verified_by: caller.id,
        verification_code_hash: null,
        verification_expires_at: null,
        verification_attempts: 0,
        updated_by: caller.id,
        updated_at: verifiedAt,
      }).eq('id', 'default');
      if (error) return json({ error: 'Could not save verification.' }, 500);
      await db.from('sms_preferences').upsert({
        phone_e164: config.owner_phone_e164,
        transactional_status: 'opted_in',
        phone_verified_at: verifiedAt,
        consent_source: 'owner_admin_verified_relay',
        consent_version: 'owner-relay-2026-11-29',
      }, { onConflict: 'phone_e164' });
      await recordRelayEvent(db, { eventType: 'owner_verification', status: 'verified', actorId: caller.id });
      return json({ ok: true, verified: true, message: 'Owner number verified. You can now enable the relay.' });
    }

    if (action === 'set_enabled') {
      const enabled = body.enabled === true;
      if (enabled && !config.owner_number_verified) return json({ error: 'Verify the owner number before enabling the relay.' }, 409);
      const updatedAt = new Date().toISOString();
      const { error } = await db.from('sms_owner_relay_config').update({ enabled, updated_by: caller.id, updated_at: updatedAt }).eq('id', 'default');
      if (error) return json({ error: 'Could not update the relay.' }, 500);
      await recordRelayEvent(db, { eventType: 'owner_relay_setting', status: enabled ? 'enabled' : 'disabled', actorId: caller.id });
      return json({ ok: true, enabled });
    }

    return json({ error: 'Unknown action.' }, 400);
  } catch (error) {
    console.error('[owner-sms-relay] error', error instanceof Error ? error.message : 'unknown');
    return json({ error: 'Could not complete that owner-relay action.' }, 500);
  }
});
