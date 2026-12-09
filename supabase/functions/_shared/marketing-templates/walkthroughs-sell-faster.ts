// Campaign: "Sell faster with scheduled walkthroughs" (2026-12)
// Educates all sellers about scheduled video walkthroughs, then pairs it with
// Featured and Pro. Same premium dark/glow look as pro-and-featured.ts.
// Hero photo: Unsplash (photo YQegYlQW06U), free under the Unsplash License.
import { MK, FONT, esc, marketingShell, SITE_URL } from "./brand.ts";
import { HEADING_FONT_STACK as HFONT } from "../email-brand/tokens.ts";
import { glowButton, VIEWS_MULTIPLIER } from "./pro-and-featured.ts";

export const WT_CAMPAIGN_ID = "2026-12-walkthroughs-sell-faster";
export const WT_SUBJECT = "Set up scheduled walkthroughs and sell your truck faster";
export const WT_PREHEADER = "Let serious buyers book a live video tour of your truck, on your schedule.";
export const WT_HERO = "https://nbrehbwfsmedbelzntqs.supabase.co/storage/v1/object/public/email-assets/walkthroughs-sell-faster-2026-12.jpg";

const utm = (path: string, c: string) => `${SITE_URL}${path}${path.includes("?") ? "&" : "?"}utm_source=email&utm_medium=campaign&utm_campaign=${WT_CAMPAIGN_ID}&utm_content=${c}`;
export const WT_SETUP = (c: string) => utm("/dashboard/account/scheduling", c);

export interface WalkthroughSellOpts { firstName?: string | null; unsubscribeUrl: string; featuredPrice?: string; proMonthly?: string }

const benefit = (n: string, title: string, body: string) => `
  <td width="33%" valign="top" style="padding:0 6px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#141418;border:1px solid rgba(255,138,61,0.28);border-radius:16px;"><tr><td style="padding:18px 14px;">
      <div style="font-family:${HFONT};font-size:22px;font-weight:800;color:#ff6a1a;text-shadow:0 0 16px rgba(255,106,26,0.6);margin-bottom:8px;">${n}</div>
      <div style="font-family:${HFONT};font-size:15px;font-weight:700;color:#ffffff;margin-bottom:6px;">${title}</div>
      <div style="font-family:${FONT};font-size:13px;line-height:1.5;color:#a1a1aa;">${body}</div>
    </td></tr></table>
  </td>`;

const step = (n: number, title: string, body: string) => `
  <tr><td width="44" valign="top" style="padding:16px 12px 16px 0;border-top:1px solid ${MK.border};">
    <div style="width:30px;height:30px;line-height:30px;text-align:center;border-radius:999px;background:#ff6a1a;background-image:linear-gradient(135deg,#ff8a3d,#e8540a);box-shadow:0 0 16px rgba(255,106,26,0.55);font-family:${HFONT};font-size:14px;font-weight:800;color:#fff;">${n}</div>
  </td><td style="padding:16px 0;border-top:1px solid ${MK.border};">
    <div style="font-family:${HFONT};font-size:16px;font-weight:700;color:${MK.text};margin-bottom:4px;">${title}</div>
    <div style="font-family:${FONT};font-size:14px;line-height:1.55;color:${MK.textSecondary};">${body}</div>
  </td></tr>`;

export function buildWalkthroughSellHtml(o: WalkthroughSellOpts): string {
  const fp = o.featuredPrice ?? "$49", pm = o.proMonthly ?? "$79";
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  const hero = `
  <tr><td style="padding:0;">
    <a href="${esc(WT_SETUP("hero_image"))}"><img src="${WT_HERO}" alt="A buyer checks out a lit-up food truck at night" width="600" border="0" style="display:block;width:100%;max-width:600px;height:auto;border:0;" /></a>
  </td></tr>
  <tr><td style="padding:0 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:-46px;background:#08080a;background-image:radial-gradient(circle at 50% 0%,rgba(255,106,26,0.30) 0%,rgba(8,8,10,0) 70%);border:1px solid rgba(255,138,61,0.40);border-radius:22px;box-shadow:0 20px 60px -24px rgba(255,106,26,0.7);">
      <tr><td align="center" style="padding:30px 24px 28px;">
        <div style="display:inline-block;border:1px solid rgba(255,138,61,0.55);border-radius:999px;padding:5px 14px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#ff8a3d;margin-bottom:16px;">&#9679;&nbsp; New: Scheduled walkthroughs</div>
        <h1 style="font-family:${HFONT};font-size:32px;line-height:1.15;font-weight:800;color:#ffffff;margin:0 0 14px;">Sell your truck faster.<br/><span style="color:#ff6a1a;text-shadow:0 0 22px rgba(255,106,26,0.55);">Let buyers see it live.</span></h1>
        <p style="font-family:${FONT};font-size:16px;line-height:1.6;color:#d4d4d8;margin:0 0 22px;">${name ? `Hi ${esc(name)}, b` : "B"}uyers want a closer look before they drive hours or make an offer. With scheduled walkthroughs, they book a live video tour of your truck at a time that works for you. Vendibook hosts the call: we send you and the buyer a private, secure walkthrough link, so there's nothing to set up and no personal numbers to share.</p>
        ${glowButton("Turn on walkthroughs", WT_SETUP("hero_cta"))}
        <p style="font-family:${FONT};font-size:12px;color:#a1a1aa;margin:14px 0 0;">Free on every listing. Takes about 2 minutes.</p>
      </td></tr>
    </table>
  </td></tr>`;

  const why = `
  <tr><td style="padding:30px 28px 6px;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin-bottom:8px;">Why sellers turn it on</div>
    <h2 style="font-family:${HFONT};font-size:24px;line-height:1.25;font-weight:800;color:${MK.text};margin:0 0 6px;">More detail. More confidence. Fewer tire-kickers.</h2>
  </td></tr>
  <tr><td style="padding:12px 22px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#08080a;border-radius:20px;"><tr><td style="padding:16px 10px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
        ${benefit("01", "Show every detail", "Walk them through the line, hood, generator and wear that photos can't capture.")}
        ${benefit("02", "Serious buyers only", "People who book a tour are ready to talk. Answer questions once, live.")}
        ${benefit("03", "Secure Vendibook link", "We send both of you a private link to join. No apps, no swapping phone numbers.")}
      </tr></table>
    </td></tr></table>
  </td></tr>`;

  const how = `
  <tr><td style="padding:28px 28px 8px;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin-bottom:8px;">How to activate</div>
    <h2 style="font-family:${HFONT};font-size:22px;font-weight:800;color:${MK.text};margin:0 0 10px;">Three steps. Two minutes.</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${step(1, "Open Scheduling", "Go to Dashboard → Account → Scheduling and switch on video walkthroughs.")}
      ${step(2, "Set your hours", "Choose your timezone and the days and times you're available, then save.")}
      ${step(3, "Join with your secure link", "When a buyer books, Vendibook emails you both a private walkthrough link. At the scheduled time, tap it on your phone and show the truck live.")}
    </table>
  </td></tr>
  <tr><td align="center" style="padding:14px 28px 8px;">${glowButton("Set my walkthrough hours", WT_SETUP("steps_cta"))}</td></tr>`;

  const boost = `
  <tr><td style="padding:30px 28px 0;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin-bottom:8px;">Get more buyers to book</div>
    <h2 style="font-family:${HFONT};font-size:22px;font-weight:800;color:${MK.text};margin:0 0 14px;">Walkthroughs convert. Visibility brings them in.</h2>
  </td></tr>
  <tr><td style="padding:0 28px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid rgba(232,176,75,0.55);border-radius:20px;background:${MK.surface};box-shadow:0 14px 40px -22px rgba(184,128,31,0.6);">
      <tr><td style="padding:22px;">
        <span style="display:inline-block;background:#e8b04b;background-image:linear-gradient(135deg,#f7d488 0%,#e8b04b 42%,#b8801f 100%);color:#2a1a05;border:1px solid #ffe7a8;border-radius:999px;padding:5px 12px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">&#9819;&nbsp;Featured</span>
        <div style="font-family:${HFONT};font-size:20px;font-weight:800;color:${MK.text};margin:12px 0 6px;">About ${VIEWS_MULTIPLIER}x more views</div>
        <div style="font-family:${FONT};font-size:14px;line-height:1.55;color:${MK.textSecondary};margin-bottom:16px;">Top of matching search, a gold badge and a highlighted card, for <strong style="color:${MK.text};">${fp}</strong> per 30 days. Featured listings averaged about ${VIEWS_MULTIPLIER}x the views of standard listings over a recent 30-day period.</div>
        ${glowButton("Feature my listing", utm("/dashboard/listings", "featured_cta"))}
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:16px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0e0e11;background-image:linear-gradient(180deg,rgba(255,106,26,0.16) 0%,rgba(14,14,17,0) 45%);border:1px solid rgba(255,138,61,0.40);border-radius:20px;box-shadow:0 18px 50px -20px rgba(255,106,26,0.55);">
      <tr><td style="padding:22px;">
        <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:#ff6a1a;margin-bottom:6px;">Best value</div>
        <div style="font-family:${HFONT};font-size:22px;font-weight:800;color:#ffffff;margin-bottom:6px;">Vendibook PRO &nbsp;<span style="font-family:${FONT};font-size:15px;font-weight:600;color:#d4d4d8;">${pm}/month</span></div>
        <div style="font-family:${FONT};font-size:14px;line-height:1.55;color:#d4d4d8;margin-bottom:16px;">A 30-day Featured Boost every billing period, BuyerMatch AI buyer discovery, PricePilot appraisals and priority support.</div>
        ${glowButton("Explore Pro", utm("/pricing", "pro_cta"))}
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:24px 28px 30px;">
    <p style="font-family:${FONT};font-size:15px;line-height:1.6;color:${MK.textSecondary};margin:0 0 14px;">Questions about getting set up? Just reply. We're happy to help.<br/><strong style="color:${MK.text};">The Vendibook team</strong></p>
    <p style="font-family:${FONT};font-size:12px;line-height:1.6;color:${MK.textMuted};margin:0;">Walkthroughs are recorded, with consent requested before joining, and don't replace an in-person inspection or the purchase agreement. Upgrades increase visibility; past results don't guarantee views, inquiries or a sale. Pro does not change commissions. Photo: Unsplash.</p>
  </td></tr>`;

  return marketingShell({
    title: WT_SUBJECT, preheader: WT_PREHEADER,
    bodyRows: `${hero}${why}${how}${boost}`,
    unsubscribeUrl: o.unsubscribeUrl,
    footerNote: "You're receiving this because you list on Vendibook.",
  });
}

export function buildWalkthroughSellText(o: WalkthroughSellOpts): string {
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  return [name ? `Hi ${name},` : "Hi there,", "",
    "Sell your truck faster. Let buyers see it live.",
    "With scheduled walkthroughs, buyers book a live video tour of your truck at a time that works for you. Vendibook sends you both a private, secure link to join, so there is nothing to set up.", "",
    "1. Dashboard → Account → Scheduling: switch on video walkthroughs.",
    "2. Set your timezone, days and hours, then save.",
    "3. When a buyer books, Vendibook emails you both a private, secure walkthrough link. Tap it at the scheduled time and show the truck live.",
    `Turn on walkthroughs: ${WT_SETUP("text_cta")}`, "",
    `Featured (${o.featuredPrice ?? "$49"}/30 days, about ${VIEWS_MULTIPLIER}x more views on average): ${utm("/dashboard/listings", "featured_text")}`,
    `Vendibook Pro (${o.proMonthly ?? "$79"}/month): ${utm("/pricing", "pro_text")}`, "",
    "Past results don't guarantee views or a sale.", `Unsubscribe: ${o.unsubscribeUrl}`].join("\n");
}
