// ─────────────────────────────────────────────────────────────
// Reusable template: "What's new on Vendibook" (2026-12, owner request).
// Same premium look as pro-and-featured.ts (site fonts, glowing orange CTAs,
// dark glow panels, gold Featured badge). Sections: Featured listings, new
// listings, rentals, APPROVE financing (homepage banner creative), recent
// blog posts. Listings come from live data at send time; every section hides
// itself when empty. Financing copy is APPROVE-only and never promises terms.
// ─────────────────────────────────────────────────────────────
import { MK, FONT, esc, marketingShell, SITE_URL } from "./brand.ts";
import { HEADING_FONT_STACK as HFONT } from "../email-brand/tokens.ts";
import { glowButton } from "./pro-and-featured.ts";
import type { CampaignListing } from "./feature-your-listing.ts";

export const WHATS_NEW_SUBJECT_DEFAULT = "What's new on Vendibook";
export const APPROVE_URL = "https://financing.approvepayments.com/vendibook";
export const APPROVE_BANNER_URL = `${SITE_URL}/images/partners/approve-financing-banner.png`;

export interface WhatsNewPost { slug: string; title: string; excerpt: string; image: string; }
export interface WhatsNewOpts {
  campaignId: string;
  subject?: string;
  firstName?: string | null;
  featured: CampaignListing[];
  newListings: CampaignListing[];
  rentals: CampaignListing[];
  posts: WhatsNewPost[];
  unsubscribeUrl: string;
}

const abs = (u: string) => (/^https?:/i.test(u) ? u : `${SITE_URL}${u.startsWith("/") ? "" : "/"}${u}`);
function track(o: WhatsNewOpts, path: string, content: string) {
  const url = abs(path);
  return `${url}${url.includes("?") ? "&" : "?"}utm_source=email&utm_medium=newsletter&utm_campaign=${encodeURIComponent(o.campaignId)}&utm_content=${content}`;
}
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
function price(l: CampaignListing) {
  if (l.mode === "sale") return l.price_sale ? money(l.price_sale) : "For sale";
  if (l.price_daily) return `${money(l.price_daily)}/day`;
  if (l.price_weekly) return `${money(l.price_weekly)}/week`;
  return "For rent";
}
const place = (l: CampaignListing) => [l.city, l.state].filter(Boolean).join(", ");

function sectionHead(kicker: string, title: string) {
  return `<tr><td style="padding:30px 28px 12px;">
    <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:${MK.orangeOnWhite};margin:0 0 6px;">${esc(kicker)}</div>
    <h2 style="font-family:${HFONT};font-size:22px;line-height:1.25;font-weight:800;color:${MK.text};margin:0;">${esc(title)}</h2>
  </td></tr>`;
}

function card(o: WhatsNewOpts, l: CampaignListing, content: string, featured = false) {
  const href = track(o, `/listing/${encodeURIComponent(l.id)}`, content);
  const border = featured ? "1px solid rgba(232,176,75,0.65)" : `1px solid ${MK.border}`;
  const shadow = featured ? "box-shadow:0 14px 40px -22px rgba(184,128,31,0.7);" : "";
  const badge = featured
    ? `<span style="display:inline-block;background:#e8b04b;background-image:linear-gradient(135deg,#f7d488 0%,#e8b04b 42%,#b8801f 100%);color:#2a1a05;border:1px solid #ffe7a8;border-radius:999px;padding:4px 10px;font-family:${FONT};font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px;">&#9819;&nbsp;Featured</span><br/>`
    : "";
  const img = l.cover_image_url
    ? `<a href="${esc(href)}"><img src="${esc(abs(l.cover_image_url))}" alt="${esc(l.title)}" width="544" style="display:block;width:100%;height:auto;max-height:260px;object-fit:cover;border:0;border-radius:16px 16px 0 0;" /></a>`
    : "";
  return `<tr><td style="padding:0 28px 14px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:${border};border-radius:16px;background:${MK.surface};${shadow}">
      ${img ? `<tr><td>${img}</td></tr>` : ""}
      <tr><td style="padding:16px 18px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td valign="middle">
            ${badge}
            <a href="${esc(href)}" style="font-family:${HFONT};font-size:17px;font-weight:700;color:${MK.text};text-decoration:none;line-height:1.3;">${esc(l.title)}</a>
            <div style="font-family:${FONT};font-size:13px;color:${MK.textSecondary};margin-top:4px;">${esc(place(l))}${place(l) ? " &nbsp;·&nbsp; " : ""}<strong style="color:${MK.text};">${esc(price(l))}</strong></div>
          </td>
          <td valign="middle" align="right" width="96"><a href="${esc(href)}" style="display:inline-block;padding:10px 16px;border-radius:999px;background:#ff6a1a;background-image:linear-gradient(135deg,#ff8a3d 0%,#ff6a1a 55%,#e8540a 100%);box-shadow:0 6px 20px -6px rgba(255,106,26,0.75);font-family:${HFONT};font-size:13px;font-weight:700;color:#ffffff;text-decoration:none;white-space:nowrap;">View &rarr;</a></td>
        </tr></table>
      </td></tr>
    </table>
  </td></tr>`;
}

const ctaRow = (label: string, href: string) => `<tr><td align="center" style="padding:6px 28px 4px;">${glowButton(label, href)}</td></tr>`;

export function buildWhatsNewHtml(o: WhatsNewOpts): string {
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  const hero = `<tr><td style="padding:22px 28px 6px;">
    <p style="font-family:${FONT};font-size:15px;color:${MK.textSecondary};margin:0 0 14px;">${name ? `Hi ${esc(name)},` : "Hi there,"}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#08080a;background-image:radial-gradient(circle at 50% 0%,rgba(255,106,26,0.30) 0%,rgba(8,8,10,0) 65%);border:1px solid rgba(255,138,61,0.35);border-radius:20px;">
      <tr><td align="center" style="padding:30px 22px;">
        <div style="font-family:${FONT};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;font-weight:700;color:#ff6a1a;margin:0 0 10px;">Fresh on the marketplace</div>
        <h1 style="font-family:${HFONT};font-size:30px;line-height:1.2;font-weight:800;color:#ffffff;margin:0 0 10px;text-shadow:0 0 24px rgba(255,106,26,0.35);">What's new on Vendibook</h1>
        <p style="font-family:${FONT};font-size:15px;line-height:1.6;color:#d4d4d8;margin:0 0 20px;">Featured trucks and trailers, just-listed equipment, rentals ready to book, financing through APPROVE and our latest guides.</p>
        ${glowButton("Browse the Marketplace", track(o, "/search", "hero_cta"))}
      </td></tr>
    </table>
  </td></tr>`;

  const parts: string[] = [hero];
  if (o.featured.length) {
    parts.push(sectionHead("Featured", "Featured listings"), ...o.featured.map((l) => card(o, l, "featured_listing", true)), ctaRow("See All Featured", track(o, "/search", "featured_cta")));
  }
  if (o.newListings.length) {
    parts.push(sectionHead("Just listed", "New listings for sale"), ...o.newListings.map((l) => card(o, l, "new_listing")), ctaRow("Shop New Listings", track(o, "/search?mode=sale&sort=newest", "new_cta")));
  }
  if (o.rentals.length) {
    parts.push(sectionHead("Ready to book", "Rentals"), ...o.rentals.map((l) => card(o, l, "rental")), ctaRow("Find a Rental", track(o, "/search?mode=rent", "rentals_cta")));
  }
  parts.push(sectionHead("Financing", "Financing with APPROVE"), `<tr><td style="padding:0 28px 6px;">
    <a href="${esc(track(o, APPROVE_URL, "approve_banner"))}"><img src="${APPROVE_BANNER_URL}" alt="Fast, flexible financing with APPROVE. Apply online, match with lenders, and compare offers." width="544" style="display:block;width:100%;height:auto;border:0;border-radius:16px;box-shadow:0 14px 40px -22px rgba(255,106,26,0.55);" /></a>
    <p style="font-family:${FONT};font-size:15px;line-height:1.6;color:${MK.textSecondary};margin:14px 0 6px;">Apply online with APPROVE, get matched with lenders and compare the offers you receive for a truck, trailer or equipment.</p>
  </td></tr>`, ctaRow("Check Financing Options", track(o, APPROVE_URL, "approve_cta")), `<tr><td align="center" style="padding:8px 28px 0;"><p style="font-family:${FONT};font-size:12px;color:${MK.textMuted};margin:0;">Subject to lender approval and terms. Vendibook is not a lender.</p></td></tr>`);

  if (o.posts.length) {
    parts.push(sectionHead("From the blog", "Recent guides"), ...o.posts.map((p) => {
      const href = track(o, `/blog/${encodeURIComponent(p.slug)}`, "blog_post");
      return `<tr><td style="padding:0 28px 14px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${MK.border};border-radius:16px;"><tr>
        <td width="150" valign="top"><a href="${esc(href)}"><img src="${esc(abs(p.image))}" alt="" width="150" style="display:block;width:150px;height:120px;object-fit:cover;border:0;border-radius:16px 0 0 16px;" /></a></td>
        <td valign="top" style="padding:14px 16px;"><a href="${esc(href)}" style="font-family:${HFONT};font-size:15px;font-weight:700;color:${MK.text};text-decoration:none;line-height:1.3;">${esc(p.title)}</a>
        <div style="font-family:${FONT};font-size:13px;line-height:1.5;color:${MK.textSecondary};margin:6px 0 8px;">${esc(p.excerpt)}</div>
        <a href="${esc(href)}" style="font-family:${HFONT};font-size:13px;font-weight:700;color:${MK.orangeOnWhite};text-decoration:none;">Read the guide &rarr;</a></td>
      </tr></table></td></tr>`;
    }));
  }
  parts.push(`<tr><td style="padding:24px 28px 30px;"><p style="font-family:${FONT};font-size:13px;line-height:1.6;color:${MK.textMuted};margin:0;">Prices and availability are set by each seller or host and can change. Questions? Just reply to this email.</p></td></tr>`);

  return marketingShell({
    title: o.subject ?? WHATS_NEW_SUBJECT_DEFAULT,
    preheader: "Featured listings, new trucks and trailers, rentals, APPROVE financing and new guides.",
    bodyRows: parts.join(""),
    unsubscribeUrl: o.unsubscribeUrl,
    footerNote: "Vendibook is the marketplace for food trucks, trailers, mobile kitchens, and vendor spaces.",
  });
}

export function buildWhatsNewText(o: WhatsNewOpts): string {
  const name = o.firstName?.trim()?.split(/\s+/)[0];
  const list = (h: string, ls: CampaignListing[], c: string) => ls.length
    ? [h, ...ls.map((l) => `- ${l.title} (${[place(l), price(l)].filter(Boolean).join(", ")}): ${track(o, `/listing/${l.id}`, c)}`), ""] : [];
  return [
    name ? `Hi ${name},` : "Hi there,", "", "What's new on Vendibook", "",
    ...list("FEATURED LISTINGS", o.featured, "featured_listing"),
    ...list("NEW LISTINGS FOR SALE", o.newListings, "new_listing"),
    ...list("RENTALS", o.rentals, "rental"),
    "FINANCING WITH APPROVE", `Check financing options: ${track(o, APPROVE_URL, "approve_cta")}`, "Subject to lender approval and terms. Vendibook is not a lender.", "",
    ...(o.posts.length ? ["RECENT GUIDES", ...o.posts.map((p) => `- ${p.title}: ${track(o, `/blog/${p.slug}`, "blog_post")}`), ""] : []),
    `Browse: ${track(o, "/search", "hero_cta")}`, `Unsubscribe: ${o.unsubscribeUrl}`,
  ].join("\n");
}
