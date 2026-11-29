import * as React from 'npm:react@18.3.1'
import { renderAsync } from 'npm:@react-email/components@0.0.22'
import { EmailAPIError, sendLovableEmail } from 'npm:@lovable.dev/email-js@0.1.0'
import { TEMPLATES } from './registry.ts'
import { injectBrandHead } from '../email-brand/bulletproof.ts'
import { supportReplyTo } from '../supportInbox.ts'

// Server-only: reads LOVABLE_API_KEY. Import from edge functions only — never
// expose sending to the browser.

// Configuration baked in at scaffold time
const SITE_NAME = "Vendibook Marketplace"
// SENDER_DOMAIN is the verified sender subdomain FQDN (e.g., "notify.example.com").
// It MUST match the subdomain delegated to Lovable's nameservers. NEVER use the root domain.
const SENDER_DOMAIN = "notify.vendibook.com"
// FROM_DOMAIN is the domain shown in the From: header (e.g., "example.com").
// Can be the root domain when display_from_root is enabled — this is cosmetic only.
const FROM_DOMAIN = "vendibook.com"

// Staff inboxes that bounce mail; every alert sent to them is also delivered,
// as its own separate email (the original recipient list is never shown), to
// the owner's inbox. Copies of the same alert collapse into one via a
// content-based idempotency key.
const STAFF_INBOXES = new Set(['support@updates.vendibook.com', 'shawnnaharbin@vendibook.com'])
const OWNER_INBOX = 'atlasmom421@gmail.com'

async function contentKey(templateName: string, html: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(templateName + '|' + html))
  return 'owner-copy-' + Array.from(new Uint8Array(digest).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('')
}

export type SendTemplateEmailResult =
  | { sent: true }
  | { sent: false; reason: 'recipient_suppressed' }

export interface SendTemplateEmailOptions {
  templateData?: Record<string, any>
  /** Dedupes retries of the same logical send; defaults to a random UUID (no dedupe). */
  idempotencyKey?: string
  replyTo?: string
}

/**
 * Renders a registered template and sends it through Lovable's managed email
 * API. Suppression, retries, and rate limits are enforced by Lovable
 * server-side. A suppressed recipient is an expected outcome
 * ({ sent: false }); any other failure throws — EmailAPIError exposes
 * .code and .status for branching.
 */
export async function sendTemplateEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions = {}
): Promise<SendTemplateEmailResult> {
  const apiKey = Deno.env.get('LOVABLE_API_KEY')
  if (!apiKey) {
    throw new Error('LOVABLE_API_KEY is not configured')
  }

  const template = TEMPLATES[templateName]
  if (!template) {
    throw new Error(
      `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(', ')}`
    )
  }

  // Template-level `to` takes precedence — notification templates always
  // send to their fixed address.
  const recipient = template.to || to
  if (!recipient) {
    throw new Error('Recipient is required (the template defines no fixed recipient)')
  }

  const templateData = options.templateData ?? {}
  const element = React.createElement(template.component, templateData)
  // Brand chrome safety net (site fonts + Outlook font fix); a no-op for
  // templates that already render <BrandHead />.
  const html = injectBrandHead(await renderAsync(element))
  const text = await renderAsync(element, { plainText: true })
  const subject =
    typeof template.subject === 'function'
      ? template.subject(templateData)
      : template.subject

  const send = async (to: string, key: string) => {
    try {
      await sendLovableEmail(
        {
          to,
          from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
          sender_domain: SENDER_DOMAIN,
          subject,
          html,
          text,
          purpose: 'transactional',
          label: templateName,
          idempotency_key: key,
          reply_to: supportReplyTo(options.replyTo),
        },
        { apiKey, sendUrl: Deno.env.get('LOVABLE_SEND_URL') }
      )
      return true
    } catch (error) {
      if (error instanceof EmailAPIError && error.code === 'recipient_suppressed') return false
      throw error
    }
  }

  const lower = recipient.trim().toLowerCase()
  if (lower === OWNER_INBOX) {
    const ok = await send(recipient, await contentKey(templateName, html))
    return ok ? { sent: true } : { sent: false, reason: 'recipient_suppressed' }
  }
  const ok = await send(recipient, options.idempotencyKey || crypto.randomUUID())
  if (STAFF_INBOXES.has(lower)) {
    try { await send(OWNER_INBOX, await contentKey(templateName, html)) }
    catch (e) { console.warn('[send-email] owner copy failed', (e as Error)?.message) }
  }
  return ok ? { sent: true } : { sent: false, reason: 'recipient_suppressed' }
}
