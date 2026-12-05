// ─────────────────────────────────────────────────────────────
// Campaign: "Go Pro or go Featured" (2026-12)
//
// Premium seller upsell for owners of live listings who have NO actively
// Featured listing and NO active Vendibook Pro membership. Claims mirror the
// live Pricing page (MembershipPlans.tsx); the views multiplier is a past
// 30-day average and is always shown with that qualification.
// Pro CTA → /pricing (never straight to consent). Featured CTA → existing
// boost deep link on My Listings.
// ─────────────────────────────────────────────────────────────
import { MK, FONT, esc, marketingShell, SITE_URL } from "./brand.ts";
import { HEADING_FONT_STACK as HFONT } from "../email-brand/tokens.ts";

/** Website-style glowing pill CTA (bulletproof table, solid fallback). */
export function glowButton(label: string, href: string, ghost = false): string {
  const bg = ghost ? "transparent" : "#ff6a1a";
  const grad = ghost ? "" : "background-image:linear-gradient(135deg,#ff8a3d 0%,#ff6a1a 55%,#e8540a 100%);";
  const shadow = ghost ? "" : "box-shadow:0 0 0 1px rgba(255,138,61,0.55),0 10px 30px -6px rgba(255,106,26,0.75),0 0 46px rgba(255,106,26,0.40);";
  const border = ghost ? "border:1px solid rgba(255,255,255,0.28);" : "";
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;"><tr><td align="center" style="border-radius:999px;background:${bg};${grad}${shadow}${border}">
    <a href="${esc(href)}" style="display:inline-block;padding:16px 34px;font-family:${HFONT};font-size:16px;font-weight:700;letter-spacing:0.2px;color:#ffffff;text-decoration:none;border-radius:999px;">${esc(label)} &rarr;</a>
  </td></tr></table>`;
}
import type { CampaignListing } from "./feature-your-listing.ts";

export const PRO_FEATURED_CAMPAIGN_ID = "2026-12-pro-and-featured";
export const PRO_FEATURED_SUBJECT = "Your listing could be getting 3.7x more views";
export const PRO_FEATURED_PREHEADER =
  "Featured listings averaged about 3.7x the views of standard listings. Here's how to get yours seen first.";
export const VIEWS_MULTIPLIER = 3.7;
export const PRO_FEATURED_FOLLOWUP_CAMPAIGN_ID = "2026-12-pro-and-featured-followup";
export const PRO_FEATURED_FOLLOWUP_SUBJECT = "Still thinking it over? Get your listing seen first";

export function proUtm(path: string, content: string): string {
  const url = `${SITE_URL}${path}`;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}utm_source=email&utm_medium=campaign&utm_campaign=${PRO_FEATURED_CAMPAIGN_ID}&utm_content=${content}`;
}
const proUrl = (c: string) => proUtm("/pricing", c);
const featuredUrl = (l: CampaignListing | null, c: string) =>
  l ? proUtm(`/dashboard/listings?boost=${encodeURIComponent(l.id)}`, c) : proUtm("/dashboard/listings", c);

const check = (title: string, body: string, dark = false) => `
  <tr><td style="padding:0 0 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="26" valign="top" style="font-family:${FONT};font-size:15px;color:${MK.orangeOnWhite};font-weight:700;line-height:1.5;">&#10003;</td>
      <td style="font-family:${FONT};font-size:15px;line-height:1.5;color:${dark ? "#f4f4f5" : MK.text};">
        <strong style="font-weight:700;">${esc(title)}</strong><br/>
        <span style="font-size:14px;color:${dark ? "#a1a1aa" : MK.textSecondary};">${esc(body)}</span>
      </td></tr></table>
  </td></tr>`;

export interface ProFeaturedOpts {
  firstName?: string | null;
  primary: CampaignListing | null;
  unsubscribeUrl: string;
  featuredPrice?: string; // e.g. "$49"
  proMonthly?: string; // "$79"
  proAnnual?: string; // "$790"
  /** Follow-up for sellers who opened the first email. */
  followup?: boolean;
}

export function buildProFeaturedHtml(o: ProFeaturedOpts): string {
  const fp = o.featuredPrice ?? "$49", pm = o.proMonthly ?? "$79", pa = o.proAnnual ?? "$790";
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  const greeting = name ? `Hi ${esc(name)},` : "Hi there,";
  const listingLine = o.primary
    ? `Your listing <strong style="color:${MK.text};">${esc(o.primary.title)}</strong> is live, but right now it sits in standard results.`
    : "Your listing is live, but right now it sits in standard results.";

  const headline = o.followup ? "Thanks for taking a look." : "Be the listing buyers see first.";
  const lead = o.followup
    ? `${o.primary ? `You checked out how to get <strong style="color:${MK.text};">${esc(o.primary.title)}</strong> seen first.` : "You checked out how to get your listing seen first."} Here's the quick version, so you can pick what fits.`
    : `${listingLine} Two upgrades change that.`;
  const hero = `
  <tr><td style="padding:22px 28px 6px;">
    <p style="font-family:${FONT};font-size:15px;color:${MK.textSecondary};margin:0 0 14px;">${greeting}</p>
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin:0 0 8px;">For serious sellers and hosts</div>
    <h1 style="font-family:${HFONT};font-size:30px;line-height:1.2;font-weight:800;color:${MK.text};margin:0 0 12px;">${headline}</h1>
    <p style="font-family:${FONT};font-size:16px;line-height:1.6;color:${MK.textSecondary};margin:0;">${lead}</p>
  </td></tr>`;

  const stat = `
  <tr><td style="padding:18px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#08080a;background-image:radial-gradient(circle at 50% 0%,rgba(255,106,26,0.28) 0%,rgba(8,8,10,0) 65%);border:1px solid rgba(255,138,61,0.35);border-radius:20px;">
      <tr><td align="center" style="padding:28px 22px;">
        <div style="font-family:${HFONT};font-size:56px;line-height:1;font-weight:800;color:#ff6a1a;text-shadow:0 0 24px rgba(255,106,26,0.65);">${VIEWS_MULTIPLIER}x</div>
        <div style="font-family:${FONT};font-size:16px;font-weight:700;color:#f4f4f5;margin:10px 0 6px;">more views for Featured listings</div>
        <div style="font-family:${FONT};font-size:12px;line-height:1.5;color:#a1a1aa;">Featured listings on Vendibook averaged about ${VIEWS_MULTIPLIER} times the views of standard listings over a recent 30-day period. Past results don't guarantee future views, inquiries or sales.</div>
      </td></tr>
    </table>
  </td></tr>`;

  const pro = `
  <tr><td style="padding:22px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0e0e11;background-image:linear-gradient(180deg,rgba(255,106,26,0.14) 0%,rgba(14,14,17,0) 40%);border:1px solid rgba(255,138,61,0.40);border-radius:20px;box-shadow:0 18px 50px -20px rgba(255,106,26,0.55);">
      <tr><td style="padding:24px 22px 10px;">
        <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:#ff6a1a;margin-bottom:6px;">Recommended</div>
        <div style="font-family:${HFONT};font-size:24px;font-weight:800;color:#ffffff;margin-bottom:4px;">Vendibook PRO</div>
        <div style="font-family:${FONT};font-size:15px;color:#d4d4d8;margin-bottom:18px;"><strong style="color:#ffffff;font-size:20px;">${pm}</strong>/month &nbsp;·&nbsp; or ${pa}/year (save $158)</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${check("BuyerMatch AI", "Priority buyer and renter discovery for eligible sale and rental listings.", true)}
          ${check("A Featured Boost every billing period", "One 30-day Featured placement included each period, worth " + fp + " on its own.", true)}
          ${check("Reviewed outreach activity reports", "See the outreach activity behind your listings.", true)}
          ${check("PricePilot equipment appraisals", "Price with confidence before buyers start negotiating.", true)}
          ${check("PermitPath Plus", "Save, track and export permit roadmaps.", true)}
          ${check("Priority placement and support", "Get help faster when it matters.", true)}
        </table>
      </td></tr>
      <tr><td align="center" style="padding:6px 22px 24px;">
        ${glowButton("Upgrade to Pro", proUrl("pro_cta"))}
        <p style="font-family:${FONT};font-size:12px;color:#a1a1aa;margin:12px 0 0;">Cancel anytime. Applicable tax shown at checkout.</p>
      </td></tr>
    </table>
  </td></tr>`;

  const featured = `
  <tr><td style="padding:18px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid rgba(232,176,75,0.55);border-radius:20px;background:${MK.surface};box-shadow:0 14px 40px -22px rgba(184,128,31,0.6);">
      <tr><td style="padding:22px 22px 8px;">
        <span style="display:inline-block;background:#e8b04b;background-image:linear-gradient(135deg,#f7d488 0%,#e8b04b 42%,#b8801f 100%);color:#2a1a05;border:1px solid #ffe7a8;border-radius:999px;padding:5px 12px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">&#9819;&nbsp;Featured</span>
        <div style="font-family:${HFONT};font-size:20px;font-weight:800;color:${MK.text};margin:12px 0 4px;">Just want one listing seen?</div>
        <div style="font-family:${FONT};font-size:15px;color:${MK.textSecondary};margin-bottom:16px;"><strong style="color:${MK.text};">${fp}</strong> per 30 days for one listing</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
          ${check("Top of matching search results", "Priority placement where buyers and renters are already looking.")}
          ${check("Highlighted card and gold Featured badge", "Stand out on every card and on your listing page.")}
          ${check("Eligible for the homepage Featured row", "The first listings visitors see.")}
        </table>
      </td></tr>
      <tr><td align="center" style="padding:4px 22px 22px;">
        ${glowButton("Feature My Listing", featuredUrl(o.primary, "featured_cta"))}
        <p style="font-family:${FONT};font-size:12px;color:${MK.textMuted};margin:12px 0 0;">Renews every 30 days until canceled. Sale listings stop automatically when marked sold.</p>
      </td></tr>
    </table>
  </td></tr>`;

  const close = `
  <tr><td style="padding:22px 28px 30px;">
    <p style="font-family:${FONT};font-size:13px;line-height:1.6;color:${MK.textMuted};margin:0;">
      Upgrades increase visibility on Vendibook; they don't guarantee a sale, booking or specific result. BuyerMatch requires activation, eligibility and campaign capacity. Pro does not change transaction commissions. Questions? Just reply to this email.
    </p>
  </td></tr>`;

  return marketingShell({
    title: PRO_FEATURED_SUBJECT,
    preheader: PRO_FEATURED_PREHEADER,
    bodyRows: `${hero}${stat}${pro}${featured}${close}`,
    unsubscribeUrl: o.unsubscribeUrl,
    footerNote: "Vendibook is the marketplace for food trucks, trailers, mobile kitchens, and vendor spaces.",
  });
}

export function buildProFeaturedText(o: ProFeaturedOpts): string {
  const fp = o.featuredPrice ?? "$49", pm = o.proMonthly ?? "$79", pa = o.proAnnual ?? "$790";
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  return [
    name ? `Hi ${name},` : "Hi there,", "",
    o.followup ? "Thanks for taking a look. Here's the quick version, so you can pick what fits." : "Be the listing buyers see first.", "",
    `Featured listings on Vendibook averaged about ${VIEWS_MULTIPLIER}x the views of standard listings over a recent 30-day period (past results, not a guarantee).`, "",
    `VENDIBOOK PRO — ${pm}/month or ${pa}/year (save $158)`,
    "- BuyerMatch AI priority buyer and renter discovery",
    "- One 30-day Featured Boost each billing period",
    "- Reviewed outreach activity reports",
    "- PricePilot appraisals and PermitPath Plus",
    "- Priority placement and support",
    `Upgrade to Pro: ${proUrl("pro_cta")}`, "",
    `FEATURED LISTING — ${fp} per 30 days for one listing`,
    "- Top of matching search results, highlighted card, Featured badge",
    `Feature my listing: ${featuredUrl(o.primary, "featured_cta")}`, "",
    "Upgrades increase visibility; they don't guarantee results. Pro does not change commissions.",
    `Unsubscribe: ${o.unsubscribeUrl}`,
  ].join("\n");
}
