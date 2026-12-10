// Campaign: "Finish your draft and go live" (2026-12). Sent to sellers with an
// unpublished draft. Same premium dark/glow look as walkthroughs-sell-faster.ts.
import { MK, FONT, esc, marketingShell, SITE_URL } from "./brand.ts";
import { HEADING_FONT_STACK as HFONT } from "../email-brand/tokens.ts";
import { glowButton } from "./pro-and-featured.ts";
import { WT_HERO } from "./walkthroughs-sell-faster.ts";

export const DR_CAMPAIGN_ID = "2026-12-finish-your-draft";
export const DR_SUBJECT = "Your listing is almost live. Finish it in 2 minutes";
export const DR_PREHEADER = "Buyers can't find a draft. Publish it and start getting inquiries.";

const utm = (path: string, c: string) => `${SITE_URL}${path}${path.includes("?") ? "&" : "?"}utm_source=email&utm_medium=campaign&utm_campaign=${DR_CAMPAIGN_ID}&utm_content=${c}`;
export const draftUrl = (id: string | null, c: string) => id ? utm(`/edit-listing/${encodeURIComponent(id)}`, c) : utm("/dashboard/listings", c);

export interface DraftFinishOpts { firstName?: string | null; draftId: string | null; draftTitle?: string | null; draftCount?: number; unsubscribeUrl: string }

const step = (n: number, title: string, body: string) => `
  <tr><td width="44" valign="top" style="padding:16px 12px 16px 0;border-top:1px solid ${MK.border};">
    <div style="width:30px;height:30px;line-height:30px;text-align:center;border-radius:999px;background:#ff6a1a;background-image:linear-gradient(135deg,#ff8a3d,#e8540a);box-shadow:0 0 16px rgba(255,106,26,0.55);font-family:${HFONT};font-size:14px;font-weight:800;color:#fff;">${n}</div>
  </td><td style="padding:16px 0;border-top:1px solid ${MK.border};">
    <div style="font-family:${HFONT};font-size:16px;font-weight:700;color:${MK.text};margin-bottom:4px;">${title}</div>
    <div style="font-family:${FONT};font-size:14px;line-height:1.55;color:${MK.textSecondary};">${body}</div>
  </td></tr>`;

export function buildDraftFinishHtml(o: DraftFinishOpts): string {
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  const title = o.draftTitle?.trim();
  const more = (o.draftCount ?? 1) > 1 ? ` You have ${o.draftCount} drafts waiting in your dashboard.` : "";
  const hero = `
  <tr><td style="padding:0;"><a href="${esc(draftUrl(o.draftId, "hero_image"))}"><img src="${WT_HERO}" alt="A lit-up food truck at night" width="600" border="0" style="display:block;width:100%;max-width:600px;height:auto;border:0;" /></a></td></tr>
  <tr><td style="padding:0 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:-46px;background:#08080a;background-image:radial-gradient(circle at 50% 0%,rgba(255,106,26,0.30) 0%,rgba(8,8,10,0) 70%);border:1px solid rgba(255,138,61,0.40);border-radius:22px;box-shadow:0 20px 60px -24px rgba(255,106,26,0.7);">
      <tr><td align="center" style="padding:30px 24px 28px;">
        <div style="display:inline-block;border:1px solid rgba(255,138,61,0.55);border-radius:999px;padding:5px 14px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#ff8a3d;margin-bottom:16px;">&#9679;&nbsp; Draft saved</div>
        <h1 style="font-family:${HFONT};font-size:32px;line-height:1.15;font-weight:800;color:#ffffff;margin:0 0 14px;">You're almost there.<br/><span style="color:#ff6a1a;text-shadow:0 0 22px rgba(255,106,26,0.55);">Let buyers find you.</span></h1>
        ${title ? `<div style="display:inline-block;background:#141418;border:1px solid rgba(255,138,61,0.28);border-radius:12px;padding:10px 16px;font-family:${HFONT};font-size:15px;font-weight:700;color:#ffffff;margin:0 0 16px;">${esc(title)}</div>` : ""}
        <p style="font-family:${FONT};font-size:16px;line-height:1.6;color:#d4d4d8;margin:0 0 22px;">${name ? `Hi ${esc(name)}, y` : "Y"}our listing is saved, but drafts don't show up in search, so buyers and renters can't see it yet. Pick up right where you left off and publish it.${more}</p>
        ${glowButton("Finish my listing", draftUrl(o.draftId, "hero_cta"))}
        <p style="font-family:${FONT};font-size:12px;color:#a1a1aa;margin:14px 0 0;">Free to publish. Your progress is saved.</p>
      </td></tr>
    </table>
  </td></tr>`;

  const how = `
  <tr><td style="padding:30px 28px 8px;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin-bottom:8px;">What's left</div>
    <h2 style="font-family:${HFONT};font-size:22px;font-weight:800;color:${MK.text};margin:0 0 10px;">Three quick steps to go live</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${step(1, "Add your best photos", "Bright exterior shots plus the kitchen line, hood and equipment. Listings with clear photos get more serious questions.")}
      ${step(2, "Confirm price and location", "Set your asking price or rental rate and your city. Your exact address stays private.")}
      ${step(3, "Tap Publish", "Your listing goes live in search, and buyers can message you safely through Vendibook.")}
    </table>
  </td></tr>
  <tr><td align="center" style="padding:14px 28px 8px;">${glowButton("Publish my listing", draftUrl(o.draftId, "steps_cta"))}</td></tr>`;

  const help = `
  <tr><td style="padding:26px 28px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0e0e11;background-image:linear-gradient(180deg,rgba(255,106,26,0.16) 0%,rgba(14,14,17,0) 45%);border:1px solid rgba(255,138,61,0.40);border-radius:20px;box-shadow:0 18px 50px -20px rgba(255,106,26,0.55);">
      <tr><td style="padding:22px;">
        <div style="font-family:${HFONT};font-size:20px;font-weight:800;color:#ffffff;margin-bottom:6px;">Stuck on something?</div>
        <div style="font-family:${FONT};font-size:14px;line-height:1.55;color:#d4d4d8;">Just reply to this email or call (866) 690-6227 and our team will help you finish your listing.</div>
      </td></tr>
    </table>
  </td></tr>
  <tr><td style="padding:24px 28px 30px;">
    <p style="font-family:${FONT};font-size:15px;line-height:1.6;color:${MK.textSecondary};margin:0 0 14px;">See you live soon,<br/><strong style="color:${MK.text};">The Vendibook team</strong></p>
    <p style="font-family:${FONT};font-size:12px;line-height:1.6;color:${MK.textMuted};margin:0;">Publishing doesn't guarantee views, inquiries, a sale or a booking. Photo: Unsplash.</p>
  </td></tr>`;

  return marketingShell({ title: DR_SUBJECT, preheader: DR_PREHEADER, bodyRows: `${hero}${how}${help}`,
    unsubscribeUrl: o.unsubscribeUrl, footerNote: "You're receiving this because you started a listing on Vendibook." });
}

export function buildDraftFinishText(o: DraftFinishOpts): string {
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  return [name ? `Hi ${name},` : "Hi there,", "",
    `Your listing${o.draftTitle ? ` "${o.draftTitle}"` : ""} is saved, but drafts don't show up in search yet.`, "",
    "1. Add your best photos.", "2. Confirm price and location (your exact address stays private).", "3. Tap Publish.", "",
    `Finish my listing: ${draftUrl(o.draftId, "text_cta")}`, "",
    "Need help? Reply to this email or call (866) 690-6227.", `Unsubscribe: ${o.unsubscribeUrl}`].join("\n");
}
