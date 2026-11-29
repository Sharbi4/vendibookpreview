/**
 * Five-minute inbound backstop plus hourly read-only Twilio reconciliation.
 * Existing MessageSid claims prevent duplicate tickets and consent events.
 * Outbound reads update existing logs and import only non-sensitive support
 * messages; verification codes are never copied into the admin inbox.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.2';
import { getCaller, isAdminUser, isCronCaller } from '../_shared/callerGuard.ts';
import { processInboundText } from '../_shared/inboundText.ts';
import {
  collectTwilioPages,
  reconcileOutboundMessage,
  twilioMessageDate,
  type TwilioMessage,
  type TwilioPage,
} from '../_shared/twilioReconciliation.ts';

const SUPPORT_LINE = '+18666906227';
const GATEWAY = 'https://connector-gateway.lovable.dev/twilio';
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!(await isCronCaller(req))) {
    const caller = await getCaller(req);
    if (!caller || !(await isAdminUser(caller.id))) return json({ error: 'Forbidden' }, 403);
  }

  const lovableKey = Deno.env.get('LOVABLE_API_KEY');
  const twilioKey = Deno.env.get('TWILIO_API_KEY');
  if (!lovableKey || !twilioKey) return json({ error: 'Twilio is not configured' }, 503);
  const reqBody = await req.json().catch(() => ({}));

  const twilioGet = async (path: string) => {
    const response = await fetch(`${GATEWAY}${path}`, {
      headers: { Authorization: `Bearer ${lovableKey}`, 'X-Connection-Api-Key': twilioKey },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      await response.body?.cancel();
      throw new Error(`Twilio read failed [${response.status}]`);
    }
    return response.json();
  };

  if (reqBody?.check === 'webhook_signing') {
    // Signed no-op health check; it never processes a message or changes state.
    const accountSid = String(reqBody.account_sid ?? '');
    const token = Deno.env.get('TWILIO_AUTH_TOKEN') ?? '';
    if (!/^AC[0-9a-f]{32}$/.test(accountSid)) return json({ error: 'account_sid required' }, 400);
    if (!token) return json({ auth_token_present: false, auth_token_valid: false });
    const probe = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}.json`, {
      headers: { Authorization: 'Basic ' + btoa(`${accountSid}:${token}`) },
      signal: AbortSignal.timeout(10000),
    });
    await probe.body?.cancel();
    const webhookUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/twilio-inbound-webhook`;
    const params: Record<string, string> = { VendibookSelfTest: 'webhook_signing', To: SUPPORT_LINE };
    const data = webhookUrl + Object.keys(params).sort().map((key) => key + params[key]).join('');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data)));
    const signature = btoa(String.fromCharCode(...mac));
    const hook = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Twilio-Signature': signature },
      body: new URLSearchParams(params),
      signal: AbortSignal.timeout(10000),
    });
    const hookText = (await hook.text()).slice(0, 40);
    return json({
      auth_token_present: true,
      auth_token_valid: probe.ok,
      twilio_status: probe.status,
      webhook_status: hook.status,
      webhook_accepts_signed: hook.ok && hookText === 'signed-ok',
    });
  }

  const reconcile = reqBody?.mode === 'reconcile';
  const requestedHours = Number(reqBody?.lookback_hours ?? (reconcile ? 720 : 6));
  const lookbackHours = Number.isFinite(requestedHours) ? Math.min(720, Math.max(1, Math.floor(requestedHours))) : 6;
  const cutoff = Date.now() - lookbackHours * 3_600_000;

  const listMessages = async (direction: 'inbound' | 'outbound'): Promise<TwilioMessage[]> => {
    const filter = direction === 'inbound' ? { To: SUPPORT_LINE } : { From: SUPPORT_LINE };
    return collectTwilioPages(async (page): Promise<TwilioPage> => {
      const query = new URLSearchParams({ ...filter, PageSize: '100', Page: String(page) });
      const data = await twilioGet(`/Messages.json?${query}`) as TwilioPage;
      const rows = data.messages ?? [];
      const relevant = rows.filter((message) => {
        const at = Date.parse(message.date_created);
        return Number.isFinite(at) && at >= cutoff
          && (direction === 'inbound' ? message.direction === 'inbound' : message.direction.startsWith('outbound'));
      });
      // Provider pages are newest first. Stop after the first page containing
      // history beyond the window, while retaining newer rows from that page.
      const allWithinWindow = rows.length > 0 && rows.every((message) => Date.parse(message.date_created) >= cutoff);
      return { messages: relevant, next_page_uri: allWithinWindow ? data.next_page_uri : null };
    });
  };

  try {
    const inbound = await listMessages('inbound');
    const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {
      auth: { persistSession: false },
    });
    const { data: known } = inbound.length
      ? await db.from('sms_inbound_messages').select('twilio_message_sid').in('twilio_message_sid', inbound.map((message) => message.sid))
      : { data: [] };
    const seen = new Set((known ?? []).map((row: { twilio_message_sid: string }) => row.twilio_message_sid));

    let picked = 0;
    let failures = 0;
    for (const message of inbound.filter((item) => !seen.has(item.sid)).reverse()) {
      try {
        const result = await processInboundText(db, {
          From: message.from,
          To: message.to,
          Body: message.body ?? '',
          MessageSid: message.sid,
          NumMedia: message.num_media ?? '0',
          SyncedBy: reconcile ? 'support-text-hourly-reconciliation' : 'support-text-sync',
        }, new Date(twilioMessageDate(message)));
        if (result.processed) picked += 1;
      } catch {
        failures += 1;
      }
    }

    if (!reconcile) {
      if (picked) console.log(`support-text-sync: picked up ${picked} missed text(s)`);
      return json({ checked: inbound.length, picked_up: picked, failed: failures });
    }

    const outbound = await listMessages('outbound');
    const outcomes = { updated: 0, updated_legacy: 0, imported: 0, duplicate: 0, skipped_sensitive: 0 };
    const outboundBySid = new Map(outbound.map((message) => [message.sid, message]));
    for (const message of outbound) {
      try {
        const result = await reconcileOutboundMessage(db, message);
        outcomes[result] += 1;
      } catch {
        failures += 1;
      }
    }

    // Targeted SID reads cover old rows outside the current list window and
    // avoid making the hourly job page through the account's entire history.
    const { data: pending, error: pendingError } = await db
      .from('sms_message_log_v2')
      .select('provider_message_sid')
      .is('delivery_status', null)
      .not('provider_message_sid', 'is', null)
      .order('created_at', { ascending: false })
      .limit(100);
    if (pendingError) throw new Error('Pending delivery lookup failed');
    let targetedStatusChecks = 0;
    for (const row of pending ?? []) {
      const sid = row.provider_message_sid;
      if (!/^SM[0-9a-f]{32}$/i.test(sid) || outboundBySid.has(sid)) continue;
      try {
        const message = await twilioGet(`/Messages/${sid}.json`) as TwilioMessage;
        const result = await reconcileOutboundMessage(db, message);
        outcomes[result] += 1;
        targetedStatusChecks += 1;
      } catch {
        failures += 1;
      }
    }

    return json({
      checked: inbound.length,
      picked_up: picked,
      outbound_checked: outbound.length,
      targeted_status_checks: targetedStatusChecks,
      outcomes,
      failed: failures,
      lookback_hours: lookbackHours,
    });
  } catch (error) {
    console.error('support-text-sync reconciliation failed', error instanceof Error ? error.message : 'unknown');
    return json({ error: error instanceof Error ? error.message : 'Twilio reconciliation failed' }, 502);
  }
});
