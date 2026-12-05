// Private seller reply to a Vendibook-relayed offer. The seller opens a link
// with a one-off token; the reply comes to Vendibook first (admin alert) and is
// never forwarded to the buyer automatically.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts';
import { maskContactDetails } from '../_shared/contactPatterns.ts';
import { adminAlertEmails, adminNoticeKey } from '../_shared/adminRecipients.ts';
import { FEE_CONFIG } from '../_shared/feeConfig.ts';

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const sha = async (v: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))).map((x) => x.toString(16).padStart(2, '0')).join('');

const Body = z.discriminatedUnion('action', [
  z.object({ action: z.literal('read'), token: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.object({ action: z.literal('respond'), token: z.string().regex(/^[a-f0-9]{64}$/), decision: z.enum(['accepted', 'declined']), message: z.string().max(1000).optional() }),
]);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'This link is not valid.' }, 400);
  const p = parsed.data;
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: row, error } = await db.from('seller_offer_responses').select('*').eq('token_hash', await sha(p.token)).maybeSingle();
    if (error) throw error;
    if (!row) return json({ error: 'This link is not valid.' }, 404);
    const { data: listing } = await db.from('listings').select('id,title,cover_image_url,city,state').eq('id', row.listing_id).maybeSingle();
    const feePct = FEE_CONFIG.saleSellerFeePct;
    const netCents = Math.round(row.amount_cents * (1 - feePct / 100));
    const view = {
      listing: listing ? { id: listing.id, title: listing.title, image: listing.cover_image_url, location: [listing.city, listing.state].filter(Boolean).join(', ') } : null,
      buyer: row.buyer_label, amountCents: row.amount_cents, netCents, feePct,
      decision: row.decision, expired: new Date(row.expires_at) < new Date(),
    };
    if (p.action === 'read') return json(view);
    if (row.decision) return json({ ...view, already: true });
    if (view.expired) return json({ error: 'This offer link has expired. Reply to our email and we will help.' }, 410);
    const message = p.message?.trim() ? maskContactDetails(p.message.trim()) : null;
    const { data: updated, error: upErr } = await db.from('seller_offer_responses')
      .update({ decision: p.decision, seller_message: message, responded_at: new Date().toISOString() })
      .eq('id', row.id).is('decision', null).select('id').maybeSingle();
    if (upErr) throw upErr;
    if (!updated) return json({ ...view, already: true });
    let reminderNote: string | null = null;
    if (row.reminder_email_id && row.reminder_scheduled_at && new Date(row.reminder_scheduled_at) > new Date()) {
      const key = Deno.env.get('RESEND_API_KEY');
      const r = key ? await fetch(`https://api.resend.com/emails/${row.reminder_email_id}/cancel`, { method: 'POST', headers: { Authorization: `Bearer ${key}` } }).catch(() => null) : null;
      if (!r?.ok) {
        console.error('reminder cancel failed', r?.status, r ? await r.text() : 'no key');
        reminderNote = `Note: a reminder email to the seller is still scheduled (Resend ID ${row.reminder_email_id}). It tells the seller there is nothing more to do if they already answered.`;
      }
    }
    const verb = p.decision === 'accepted' ? 'accepted' : 'declined';
    await Promise.all(adminAlertEmails().map((to) => invokeTransactionalEmail({
      templateName: 'generic-notice', recipientEmail: to,
      idempotencyKey: adminNoticeKey(`seller-offer-response:${row.id}`, to),
      templateData: {
        heading: `Seller ${verb} the $${(row.amount_cents / 100).toLocaleString('en-US')} offer`,
        paragraphs: [
          `Listing: ${listing?.title ?? row.listing_id}. Buyer: ${row.buyer_label}.`,
          message ? `Seller's message (held for review, not sent to the buyer): "${message}"` : 'No message was included.',
          p.decision === 'accepted' ? 'Next step: send the buyer the purchase link and relay the reviewed message.' : 'Next step: let the buyer know the seller passed.',
          ...(reminderNote ? [reminderNote] : []),
        ],
        ctaLabel: 'Open listing', ctaUrl: `https://vendibook.com/listing/${row.listing_id}`,
      },
    }).catch((e) => console.error('admin alert failed', e))));
    return json({ ...view, decision: p.decision });
  } catch (e) {
    console.error('seller-offer-response error', e);
    return json({ error: 'Something went wrong saving your answer. Please try again.' }, 500);
  }
});
