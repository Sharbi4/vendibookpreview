// "What's new on Vendibook" newsletter — the reusable going-forward template.
// Admin-gated (same auth as send-pro-featured-campaign). Modes:
// preview_count | preview_html | test | broadcast. Broadcast requires
// confirm === campaignId; sends logged per campaign in blog_campaign_sends so
// a campaign never mails anyone twice. Listings are pulled live at send time.
// deno-lint-ignore-file no-explicit-any
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { z } from "https://esm.sh/zod@3.23.8";
import { isMailableAddress } from "../_shared/marketingAudience.ts";
import { isInternalCaller } from "../_shared/internalAuth.ts";
import { isAllowedTestRecipient } from "../_shared/callerGuard.ts";
import { MARKETING_FROM, MARKETING_REPLY_TO } from "../_shared/marketing-templates/brand.ts";
import { unsubToken } from "../_shared/unsubscribeToken.ts";
import { buildWhatsNewHtml, buildWhatsNewText, WHATS_NEW_SUBJECT_DEFAULT, type WhatsNewPost } from "../_shared/marketing-templates/whats-new.ts";

import { NEWSLETTER_BLOG_CATALOG } from "../_shared/newsletterBlogCatalog.ts";

const Body = z.object({
  mode: z.enum(["preview_count", "preview_html", "test", "broadcast"]).default("preview_count"),
  campaignId: z.string().regex(/^[a-z0-9-]{6,60}$/).optional(),
  subject: z.string().min(3).max(120).optional(),
  testEmail: z.string().optional(),
  previewFirstName: z.string().max(40).optional(),
  confirm: z.string().optional(),
  limit: z.number().int().min(1).max(150).optional(), // batch size so a run fits the function time limit
  posts: z.array(z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), title: z.string().max(140), excerpt: z.string().max(300), image: z.string().max(400) })).max(3).optional(),
});

const COLS = "id, title, cover_image_url, city, state, mode, category, price_sale, price_daily, price_weekly, featured_enabled, featured_expires_at, published_at";
const TEST_PREFIXES = ["Demo%", "QA %", "QA_%", "QA-%", "Test %", "E2E %", "Smoke %", "Sandbox %"];
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    let callerId: string | null = null;
    const ops = Deno.env.get("FEATURE_CAMPAIGN_TOKEN") ?? "";
    const internalOps = !!ops && (req.headers.get("x-admin-task-secret") ?? "").trim() === ops;
    if (!internalOps && !isInternalCaller(req)) {
      const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      if (!token) return json({ error: "Unauthorized" }, 401);
      const { data } = await admin.auth.getUser(token);
      callerId = data?.user?.id ?? null;
      if (!callerId) return json({ error: "Unauthorized" }, 401);
      const { data: isAdmin } = await admin.rpc("has_role", { _user_id: callerId, _role: "admin" });
      if (!isAdmin) return json({ error: "Forbidden" }, 403);
    }
    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const b = parsed.data;
    const campaignId = b.campaignId ?? `whats-new-${new Date().toISOString().slice(0, 10)}`;
    const subject = b.subject ?? WHATS_NEW_SUBJECT_DEFAULT;
        const unsubFor = (e: string) => `${url}/functions/v1/marketing-unsubscribe?e=${encodeURIComponent(e)}&t=${unsubToken(e)}`;

    // ---- live listings (public, unlisted excluded, test titles excluded) ----
    const base = () => {
      let q = admin.from("listings").select(COLS).eq("status", "published").eq("moderation_status", "clear")
        .is("deleted_at", null).not("published_at", "is", null).not("cover_image_url", "is", null)
        .or("unlisted.is.null,unlisted.eq.false");
      for (const p of TEST_PREFIXES) q = q.not("title", "ilike", p);
      return q;
    };
    const now = new Date().toISOString();
    const [f, n, r, hist, mine] = await Promise.all([
      base().eq("featured_enabled", true).gt("featured_expires_at", now).order("published_at", { ascending: false }).limit(60),
      base().eq("mode", "sale").order("published_at", { ascending: false }).limit(60),
      base().eq("mode", "rent").order("published_at", { ascending: false }).limit(60),
      admin.from("newsletter_highlights").select("kind, item_key, created_at").neq("campaign_id", campaignId).order("created_at", { ascending: false }).limit(5000),
      admin.from("newsletter_highlights").select("kind, item_key").eq("campaign_id", campaignId),
    ]);
    if (f.error || n.error || r.error || hist.error || mine.error) return json({ error: `Query failed: ${(f.error ?? n.error ?? r.error ?? hist.error ?? mine.error)!.message}` }, 500);
    // Rotation: never-shown items first (newest first), then the ones shown longest ago.
    const lastShown = new Map<string, number>();
    for (const h of hist.data ?? []) { const k = `${h.kind}:${h.item_key}`; if (!lastShown.has(k)) lastShown.set(k, new Date(h.created_at).getTime()); }
    const rotate = <T,>(kind: string, pool: T[], key: (x: T) => string, count: number, skip = new Set<string>()) =>
      pool.map((x, i) => ({ x, i, t: lastShown.get(`${kind}:${key(x)}`) ?? -1 }))
        .filter(({ x }) => !skip.has(key(x)))
        .sort((a, b) => a.t - b.t || a.i - b.i).slice(0, count).map(({ x }) => x);
    // A campaign keeps the picks it started with so every batch matches.
    const locked = new Map<string, Set<string>>();
    for (const h of mine.data ?? []) { if (!locked.has(h.kind)) locked.set(h.kind, new Set()); locked.get(h.kind)!.add(h.item_key); }
    const pick = <T,>(kind: string, pool: T[], key: (x: T) => string, count: number, skip?: Set<string>) =>
      locked.has(kind) ? pool.filter((x) => locked.get(kind)!.has(key(x))) : rotate(kind, pool, key, count, skip);
    const featured = pick("featured", f.data ?? [], (l: any) => l.id, 3);
    const fIds = new Set(featured.map((l: any) => l.id));
    const newListings = pick("new", (n.data ?? []).filter((l: any) => !fIds.has(l.id)), (l: any) => l.id, 3);
    const rentals = pick("rental", (r.data ?? []).filter((l: any) => !fIds.has(l.id)), (l: any) => l.id, 3);
    const posts = b.posts ?? pick("post", NEWSLETTER_BLOG_CATALOG, (p) => p.slug, 2);
    const recordPicks = async () => {
      if (locked.size) return;
      const rows = [
        ...featured.map((l: any) => ({ kind: "featured", item_key: l.id })),
        ...newListings.map((l: any) => ({ kind: "new", item_key: l.id })),
        ...rentals.map((l: any) => ({ kind: "rental", item_key: l.id })),
        ...posts.map((p) => ({ kind: "post", item_key: p.slug })),
      ].map((x) => ({ ...x, campaign_id: campaignId }));
      await admin.from("newsletter_highlights").upsert(rows, { onConflict: "campaign_id,kind,item_key", ignoreDuplicates: true });
    };
    const content = { campaignId, subject, featured, newListings, rentals, posts } as any;

    if (b.mode === "preview_html") {
      return json({ campaignId, subject, html: buildWhatsNewHtml({ ...content, firstName: b.previewFirstName ?? "Sam", unsubscribeUrl: unsubFor("preview@vendibook.com") }),
        counts: { featured: featured.length, newListings: newListings.length, rentals: rentals.length, posts: posts.length } });
    }

    // ---- audience: every member with a mailable, unsuppressed address ----
    const profiles: any[] = [];
    for (let from = 0; from < 200000; from += 1000) {
      const { data, error } = await admin.from("profiles").select("id, email, first_name").not("email", "is", null).range(from, from + 999);
      if (error) return json({ error: `Profile query failed: ${error.message}` }, 500);
      profiles.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    const [{ data: unsubs }, { data: supp }, { data: sent }] = await Promise.all([
      admin.from("email_unsubscribes").select("email"),
      admin.from("suppressed_emails").select("email"),
      admin.from("blog_campaign_sends").select("email").eq("campaign_id", campaignId).eq("is_test", false).eq("status", "sent"),
    ]);
    const blocked = new Set([...(unsubs ?? []), ...(supp ?? []), ...(sent ?? [])].map((x: any) => String(x.email ?? "").toLowerCase()));
    const seen = new Set<string>();
    const recipients = profiles.flatMap((p) => {
      const email = String(p.email ?? "").trim().toLowerCase();
      if (!isMailableAddress(email) || blocked.has(email) || seen.has(email)) return [];
      seen.add(email);
      return [{ email, user_id: p.id as string, first_name: p.first_name as string | null }];
    });

    if (b.mode === "preview_count") return json({ campaignId, subject, recipients: recipients.length, sections: { featured: featured.length, newListings: newListings.length, rentals: rentals.length, posts: posts.length } });

    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return json({ error: "RESEND_API_KEY not configured" }, 500);
    const resend = new Resend(key);
    let queue = recipients;
    const isTest = b.mode === "test";
    if (isTest) {
      const t = String(b.testEmail ?? "").trim().toLowerCase();
      if (!isMailableAddress(t)) return json({ error: "Valid testEmail required" }, 400);
      if (callerId) {
        const { data: cu } = await admin.auth.admin.getUserById(callerId);
        if (!isAllowedTestRecipient(t, cu?.user?.email)) return json({ error: "Test emails can only go to your own or a Vendibook address" }, 400);
      }
      queue = [{ email: t, user_id: callerId ?? "00000000-0000-0000-0000-000000000000", first_name: b.previewFirstName ?? null }];
    } else if (b.confirm !== campaignId) {
      return json({ error: "Broadcast requires confirm equal to the campaignId." }, 400);
    } else {
      queue = queue.slice(0, b.limit ?? 150);
    }

    if (!isTest) await recordPicks();
    let ok = 0, failed = 0;
    for (const rcp of queue) {
      const unsubscribeUrl = unsubFor(rcp.email);
      const payload = { ...content, firstName: rcp.first_name, unsubscribeUrl };
      try {
        const { data, error } = await resend.emails.send({
          from: MARKETING_FROM, to: [rcp.email], reply_to: MARKETING_REPLY_TO,
          subject: isTest ? `[TEST] ${subject}` : subject,
          html: buildWhatsNewHtml(payload), text: buildWhatsNewText(payload),
          headers: { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
          tags: [{ name: "type", value: "marketing" }, { name: "campaign", value: campaignId.replace(/[^a-z0-9_-]/g, "_") }],
        });
        if (error) throw new Error(error.message);
        ok++;
        await admin.from("blog_campaign_sends").insert({ campaign_id: campaignId, user_id: rcp.user_id, email: rcp.email, status: "sent", resend_message_id: data?.id ?? null, is_test: isTest });
      } catch (e) {
        failed++;
        await admin.from("blog_campaign_sends").insert({ campaign_id: campaignId, user_id: rcp.user_id, email: rcp.email, status: "failed", error_message: (e as Error).message, is_test: isTest });
      }
      await sleep(550);
    }
    return json({ ok: true, mode: b.mode, campaignId, attempted: queue.length, sent: ok, failed, remaining: isTest ? 0 : recipients.length - queue.length });
  } catch (e) {
    console.error("send-whats-new error:", (e as Error).message);
    return json({ error: "Unexpected error" }, 500);
  }
});
