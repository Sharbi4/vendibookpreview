// Notifies everyone about a guest (logged-out) inquiry on a listing.
//
// The client inserts the lead into listing_leads (anon insert is allowed by
// RLS) and then calls this function with the lead id only. Everything sent
// is read from the database with the service role, so a caller cannot choose
// recipients or inject content. Idempotency keys are derived from the lead
// id, so repeat calls never double-send.
//
// Guest messages go person to person (owner 2026-12-19): the listing_leads
// insert already delivers the message to the seller automatically through
// managed-inquiries, so a plain message emails nobody at Vendibook. Staff are
// emailed only for a request to buy or book, which Vendibook has to action.
// - The seller is always read from listings.host_id; the client-supplied
//   listing_leads.host_id is never trusted.
// - Over the rate limits, nobody is emailed.
// - Buyer confirmations go out at most once per email per day so the form
//   can't be used to mail-bomb someone else's address.
import { getCronSecret } from '../_shared/callerGuard.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts'
import { PAYMENT_PROTECTION_REMINDER } from '../_shared/managedRelayPolicy.ts'
import { adminAlertEmails, adminNoticeKey } from '../_shared/adminRecipients.ts'

const GUEST_SOURCES = ['guest_inquiry', 'guest_request_to_buy', 'guest_request_to_book']
const SITE_URL = 'https://vendibook.com'
// Only act on fresh leads so old ids can't be replayed.
const MAX_LEAD_AGE_MS = 15 * 60 * 1000
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DAY_MS = 24 * 60 * 60 * 1000
const HOUR_MS = 60 * 60 * 1000
// Abuse limits (guest_inquiry leads, counting this one).
const MAX_PER_EMAIL_PER_DAY = 3
const MAX_PER_EMAIL_LISTING_PER_DAY = 1
const MAX_PER_SELLER_PER_HOUR = 5

function json(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let leadId = ''
  try {
    const body = await req.json()
    leadId = typeof body?.lead_id === 'string' ? body.lead_id.trim() : ''
  } catch {
    return json({ error: 'Invalid JSON body' }, 400)
  }
  if (!UUID_RE.test(leadId)) return json({ error: 'lead_id is required' }, 400)

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  const { data: lead, error: leadErr } = await supabase
    .from('listing_leads')
    .select('id, listing_id, host_id, email, name, phone, message, source, created_at, listing:listings(id, host_id, title, mode, price_sale, price_daily, city, state)')
    .eq('id', leadId)
    .maybeSingle()
  if (leadErr || !lead) return json({ error: 'Lead not found' }, 404)
  if (Date.now() - new Date(lead.created_at).getTime() > MAX_LEAD_AGE_MS) {
    return json({ skipped: true, reason: 'lead too old' })
  }

  const listing = (lead as any).listing ?? {}
  // Never trust the client-supplied host_id: anon inserts could point it at
  // any account. The seller is whoever owns the listing.
  const sellerId: string | null = listing.host_id ?? null
  const hostMismatch = !sellerId || sellerId !== lead.host_id
  const title: string = listing.title || 'your listing'
  const listingUrl = `${SITE_URL}/listing/${lead.listing_id}`
  const where = [listing.city, listing.state].filter(Boolean).join(', ')
  const price = listing.price_sale
    ? `$${Number(listing.price_sale).toLocaleString('en-US')}`
    : listing.price_daily ? `$${Number(listing.price_daily).toLocaleString('en-US')}/day` : ''
  const question = lead.message?.trim() || '(no message, buyer asked for more info)'
  const buyerFirst = lead.name?.trim().split(/\s+/)[0] || undefined

  const { data: seller } = sellerId
    ? await supabase
      .from('profiles')
      .select('id, email, full_name, first_name')
      .eq('id', sellerId)
      .maybeSingle()
    : { data: null }

  // Abuse limits, counted over recent guest inquiries (this lead included).
  const email = lead.email.trim().toLowerCase()
  // Case-insensitive exact match: escape ilike wildcards in the address.
  const emailPattern = email.replace(/[\\%_]/g, (c: string) => `\\${c}`)
  const createdAt = new Date(lead.created_at).getTime()
  const dayAgo = new Date(createdAt - DAY_MS).toISOString()
  const hourAgo = new Date(createdAt - HOUR_MS).toISOString()
  const countLeads = async (by: { email?: boolean; listingId?: string; hostId?: string }, since: string) => {
    let q = supabase.from('listing_leads').select('id', { count: 'exact', head: true })
      .in('source', GUEST_SOURCES).gte('created_at', since).lte('created_at', lead.created_at)
    if (by.email) q = q.ilike('email', emailPattern)
    if (by.listingId) q = q.eq('listing_id', by.listingId)
    if (by.hostId) q = q.eq('host_id', by.hostId)
    const { count } = await q
    return count ?? 0
  }
  const [perEmail, perEmailListing, perSeller] = await Promise.all([
    countLeads({ email: true }, dayAgo),
    countLeads({ email: true, listingId: lead.listing_id }, dayAgo),
    sellerId ? countLeads({ hostId: sellerId }, hourAgo) : Promise.resolve(0),
  ])
  const rateLimited = perEmail > MAX_PER_EMAIL_PER_DAY
    || perEmailListing > MAX_PER_EMAIL_LISTING_PER_DAY
    || perSeller > MAX_PER_SELLER_PER_HOUR
  if (rateLimited) {
    // The lead stays saved for review; a burst sends no email to anyone, so
    // it can't flood sellers, the support inbox, or a victim's address.
    console.warn('[notify-listing-lead] rate limited', { leadId, perEmail, perEmailListing, perSeller })
    return json({ skipped: true, reason: 'rate limited' })
  }

  // Same AI risk review that chat messages and offers get. It never blocks
  // delivery; it alerts staff on its own when something looks like a scam.
  if (lead.message?.trim()) {
    await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/message-risk-scan`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-cron-secret': await getCronSecret(),
        Authorization: `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
      },
      body: JSON.stringify({ kind: 'listing_lead', id: lead.id }),
    }).then((res) => res.body?.cancel()).catch((err) => console.warn('[notify-listing-lead] risk scan failed', String(err)))
  }
  const isRequest = lead.source !== 'guest_inquiry'

  // Once per email per day.
  const { count: priorBuyerLeads } = await supabase
    .from('listing_leads').select('id', { count: 'exact', head: true })
    .in('source', GUEST_SOURCES).ilike('email', emailPattern)
    .gte('created_at', dayAgo).lt('created_at', lead.created_at)
  const sendBuyerConfirmation = (priorBuyerLeads ?? 0) === 0

  const sends: Promise<{ error?: unknown } | unknown>[] = []

  // 1) Staff: only requests to buy or book, which Vendibook has to action
  //    (sale invoice / booking). Plain messages go straight to the seller.
  if (isRequest) {
    const kindLabel = lead.source === 'guest_request_to_buy' ? 'Guest request to buy' : 'Guest request to book'
    for (const recipient of adminAlertEmails()) sends.push(invokeTransactionalEmail({
      templateName: 'support-reply',
      recipientEmail: recipient,
      idempotencyKey: adminNoticeKey(`listing-lead-internal-${lead.id}`, recipient),
      templateData: {
        firstName: 'Vendibook team',
        subject: `${kindLabel}: ${title}${price ? ` (${price})` : ''}`,
        bodyParagraphs: [
          `A signed-out buyer sent a request for ${title}${where ? ` in ${where}` : ''}: ${listingUrl}`,
          `Buyer: ${lead.name || '(no name)'} · ${lead.email} · ${lead.phone || '(no phone)'}`,
          `Request: ${question}`,
          `Seller: ${seller?.full_name || '(unknown)'} · ${seller?.email || '(no email)'}`,
          ...(hostMismatch ? ['Check: the seller on this request did not match the listing owner.'] : []),
          'The message itself was delivered to the seller automatically. This request still needs you.',
        ],
        signedBy: 'Vendibook',
        signedTitle: 'Internal Notification',
      },
    }))
  }

  // 2) Buyer confirmation.
  if (sendBuyerConfirmation) sends.push(invokeTransactionalEmail({
    templateName: 'support-reply',
    recipientEmail: lead.email,
    idempotencyKey: `listing-lead-buyer-${lead.id}`,
    templateData: {
      firstName: buyerFirst,
      subject: isRequest ? `We got your request for ${title}` : `Your message about ${title} was sent`,
      bodyParagraphs: [
        isRequest
          ? `Thanks for your request for ${title}. We'll follow up within 1 business hour (Mon–Fri, 9am–5pm AZ time).`
          : `Your message about ${title} went straight to the seller. Their reply will arrive at this email address, and you can answer by replying to it.`,
        `Your message: "${question}"`,
        PAYMENT_PROTECTION_REMINDER,
        `Create a free account to track your requests: ${SITE_URL}/auth`,
      ],
      signedBy: 'The Vendibook Team',
      signedTitle: 'Customer Support',
    },
  }))

  if (!sends.length) return json({ success: true })
  const results = await Promise.all(sends)
  const failed = results.filter((r) => (r as { error?: unknown })?.error)
  if (failed.length === results.length) {
    console.error('[notify-listing-lead] all sends failed', { leadId })
    return json({ error: 'Failed to send notifications' }, 500)
  }
  if (failed.length) console.warn('[notify-listing-lead] some sends failed', { leadId, failed: failed.length })

  return json({ success: true })
})
