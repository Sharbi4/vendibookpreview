// Emails about public listing questions.
//  - event "asked": tells the seller a shopper posted a public question.
//  - event "answered": tells the asker the seller answered.
// The caller sends only a question id. Recipients and text are read from the
// database with the service role, and each email is claimed once on
// listing_question_askers, so repeat or forged calls never send twice or to
// a chosen address.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { z } from 'npm:zod@3'
import { invokeTransactionalEmail } from '../_shared/invokeTransactionalEmail.ts'
import { PAYMENT_PROTECTION_REMINDER } from '../_shared/managedRelayPolicy.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
}
const SITE_URL = 'https://vendibook.com'
const FRESH_MS = 15 * 60 * 1000
const Body = z.object({ question_id: z.string().uuid(), event: z.enum(['asked', 'answered']) })

function json(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400)
  const { question_id, event } = parsed.data

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: q } = await supabase
    .from('listing_questions')
    .select('id, listing_id, host_id, asker_name, question, answer, answered_at, status, created_at, listing:listings(title, mode)')
    .eq('id', question_id)
    .maybeSingle()
  if (!q || q.status !== 'visible') return json({ skipped: true, reason: 'not found' })

  const stamp = event === 'asked' ? q.created_at : q.answered_at
  if (!stamp || Date.now() - new Date(stamp).getTime() > FRESH_MS) return json({ skipped: true, reason: 'too old' })

  const column = event === 'asked' ? 'seller_notified_at' : 'asker_notified_at'
  const { data: claimed } = await supabase
    .from('listing_question_askers')
    .update({ [column]: new Date().toISOString() })
    .eq('question_id', q.id)
    .is(column, null)
    .select('email')
    .maybeSingle()
  if (!claimed) return json({ skipped: true, reason: 'already sent' })

  const listing = (q as { listing?: { title?: string; mode?: string } }).listing ?? {}
  const title = listing.title || 'your listing'
  const owner = listing.mode === 'rent' ? 'host' : 'seller'
  const url = `${SITE_URL}/listing/${q.listing_id}#questions`

  let recipientEmail = ''
  let templateData: Record<string, unknown>
  if (event === 'asked') {
    const { data: seller } = await supabase.from('profiles').select('email, first_name, full_name').eq('id', q.host_id).maybeSingle()
    recipientEmail = seller?.email ?? ''
    const first = seller?.first_name || seller?.full_name?.trim().split(/\s+/)[0]
    templateData = {
      subject: `New public question on ${title}`,
      kicker: 'Public question',
      heading: 'A shopper asked a question on your listing',
      greeting: first ? `Hi ${first},` : 'Hi,',
      paragraphs: [
        `${q.asker_name} asked: "${q.question}"`,
        'Your answer is posted on the listing for every shopper to see. Phone numbers, email addresses and links can\'t be posted there.',
      ],
      ctaLabel: 'Answer the question',
      ctaUrl: url,
    }
  } else {
    recipientEmail = claimed.email
    templateData = {
      subject: `The ${owner} answered your question about ${title}`,
      kicker: 'Question answered',
      heading: `The ${owner} answered your question`,
      paragraphs: [`You asked: "${q.question}"`, `Answer: "${q.answer}"`, PAYMENT_PROTECTION_REMINDER],
      ctaLabel: 'View the listing',
      ctaUrl: url,
    }
  }

  const release = () => supabase.from('listing_question_askers').update({ [column]: null }).eq('question_id', q.id)
  if (!recipientEmail) { await release(); return json({ skipped: true, reason: 'no recipient' }) }

  const { error } = await invokeTransactionalEmail({
    templateName: 'generic-notice',
    recipientEmail,
    idempotencyKey: `listing-question-${event}-${q.id}`,
    templateData,
    metadata: { question_id: q.id, listing_id: q.listing_id, event },
  })
  if (error) {
    await release()
    console.error('listing-question-notify send failed', { question_id: q.id, event })
    return json({ error: 'send failed' }, 502)
  }
  return json({ sent: true })
})
