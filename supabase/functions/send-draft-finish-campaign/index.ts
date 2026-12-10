// "Finish your draft" seller campaign (2026-12).
// Audience: distinct hosts with >= 1 non-deleted draft listing (CTA = their newest draft).
// mode "test" sends one copy to body.test_email.
// Admin/internal only. Modes: preview_count | broadcast (needs confirm = campaign id).
// Dedupe: blog_campaign_sends (campaign_id) + Resend Idempotency-Key per recipient.
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { isMailableAddress } from "../_shared/marketingAudience.ts";
import { isInternalCaller } from "../_shared/internalAuth.ts";
import { MARKETING_FROM, MARKETING_REPLY_TO } from "../_shared/marketing-templates/brand.ts";
import { DR_CAMPAIGN_ID as WT_CAMPAIGN_ID, DR_SUBJECT as WT_SUBJECT, buildDraftFinishHtml, buildDraftFinishText } from "../_shared/marketing-templates/finish-your-draft.ts";
import { unsubToken } from "../_shared/unsubscribeToken.ts";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-task-secret" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const TEST_PREFIXES = ["Demo%", "QA %", "QA_%", "QA-%", "Test %", "E2E %", "Smoke %", "Sandbox %"];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const ops = Deno.env.get("FEATURE_CAMPAIGN_TOKEN") ?? "";
    const opsOk = !!ops && (req.headers.get("x-admin-task-secret") ?? "").trim() === ops;
    if (!opsOk && !isInternalCaller(req)) {
      const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
      const { data: u } = await admin.auth.getUser(token);
      if (!u?.user) return json({ error: "Unauthorized" }, 401);
      const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Forbidden" }, 403);
    }
    const body = await req.json().catch(() => ({}));
    const mode = body.mode ?? "preview_count";

    const hosts = new Map<string, { id: string; title: string | null; n: number; at: string }>();
    for (let from = 0; from < 100000; from += 1000) {
      const { data, error } = await admin.from("listings").select("id, host_id, title, updated_at").eq("status", "draft")
        .is("deleted_at", null).not("host_id", "is", null).gte("updated_at", new Date(Date.now() - (Number(body.recent_days) || 3650) * 86400000).toISOString()).order("updated_at", { ascending: false }).range(from, from + 999);
      if (error) return json({ error: `Listing query failed: ${error.message}` }, 500);
      for (const l of data ?? []) {
        const h = hosts.get(l.host_id);
        if (h) h.n++; else hosts.set(l.host_id, { id: l.id, title: l.title ?? null, n: 1, at: l.updated_at });
      }
      if (!data || data.length < 1000) break;
    }
    const ids = [...hosts.keys()];
    const profiles: any[] = [];
    for (let i = 0; i < ids.length; i += 200) {
      const { data, error } = await admin.from("profiles").select("id, email, first_name").in("id", ids.slice(i, i + 200));
      if (error) return json({ error: `Profile query failed: ${error.message}` }, 500);
      profiles.push(...(data ?? []));
    }
    const [{ data: unsubs }, { data: supp }, { data: sent }] = await Promise.all([
      admin.from("email_unsubscribes").select("email"),
      admin.from("suppressed_emails").select("email"),
      admin.from("blog_campaign_sends").select("email").eq("campaign_id", WT_CAMPAIGN_ID).eq("is_test", false).eq("status", "sent"),
    ]);
    const blocked = new Set([...(unsubs ?? []), ...(supp ?? [])].map((r: any) => String(r.email ?? "").toLowerCase()));
    const sentSet = new Set((sent ?? []).map((r: any) => String(r.email ?? "").toLowerCase()));
    const c = { sellers: ids.length, missingEmail: 0, invalid: 0, suppressed: 0, alreadySent: 0 };
    const seen = new Set<string>(); const recips: any[] = [];
    for (const p of profiles) {
      const e = String(p.email ?? "").trim().toLowerCase();
      if (!e) { c.missingEmail++; continue; }
      if (!isMailableAddress(e)) { c.invalid++; continue; }
      if (blocked.has(e)) { c.suppressed++; continue; }
      if (sentSet.has(e)) { c.alreadySent++; continue; }
      if (seen.has(e)) continue; seen.add(e);
      const h = hosts.get(p.id)!;
      recips.push({ email: e, user_id: p.id, first_name: p.first_name ?? null, draft: h });
    }
    if (mode === "test") {
      const to = String(body.test_email ?? "").trim().toLowerCase();
      if (!isMailableAddress(to)) return json({ error: "test_email required" }, 400);
      const sample = recips.find((r) => r.draft.title) ?? recips[0];
      const unsub = `${url}/functions/v1/marketing-unsubscribe?e=${encodeURIComponent(to)}&t=${unsubToken(to)}`;
      const o = { firstName: "Elle", draftId: sample?.draft.id ?? null, draftTitle: sample?.draft.title ?? "2019 Freightliner food truck", draftCount: 1, unsubscribeUrl: unsub };
      const res = await fetch("https://api.resend.com/emails", { method: "POST",
        headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: MARKETING_FROM, to: [to], reply_to: MARKETING_REPLY_TO, subject: `[TEST] ${WT_SUBJECT}`, html: buildDraftFinishHtml(o), text: buildDraftFinishText(o) }) });
      const d = await res.json().catch(() => ({}));
      await admin.from("blog_campaign_sends").insert({ campaign_id: WT_CAMPAIGN_ID, email: to, status: res.ok ? "sent" : "failed", resend_message_id: d.id ?? null, is_test: true });
      return json({ mode, ok: res.ok, id: d.id ?? null, counts: { ...c, toSend: recips.length } }, res.ok ? 200 : 502);
    }
    if (mode !== "broadcast") return json({ mode, counts: { ...c, toSend: recips.length } });
    if (body.confirm !== WT_CAMPAIGN_ID) return json({ error: "confirm required" }, 400);

    const key = Deno.env.get("RESEND_API_KEY")!;
    const limit = Math.min(Math.max(Number(body.limit) || 110, 1), 200);
    const remainingAfter = Math.max(recips.length - limit, 0);
    recips.splice(limit);
    let ok = 0; const failures: any[] = [];
    for (const r of recips) {
      const unsub = `${url}/functions/v1/marketing-unsubscribe?e=${encodeURIComponent(r.email)}&t=${unsubToken(r.email)}`;
      const o = { firstName: r.first_name, draftId: r.draft.id, draftTitle: r.draft.title, draftCount: r.draft.n, unsubscribeUrl: unsub };
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `${WT_CAMPAIGN_ID}:${r.email}` },
          body: JSON.stringify({ from: MARKETING_FROM, to: [r.email], reply_to: MARKETING_REPLY_TO, subject: WT_SUBJECT,
            html: buildDraftFinishHtml(o), text: buildDraftFinishText(o),
            headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
            tags: [{ name: "type", value: "marketing" }, { name: "campaign", value: "finish_draft_2026_12" }] }),
        });
        const d = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(`[${res.status}] ${JSON.stringify(d).slice(0, 200)}`);
        ok++;
        await admin.from("blog_campaign_sends").insert({ campaign_id: WT_CAMPAIGN_ID, user_id: r.user_id, email: r.email, status: "sent", resend_message_id: d.id ?? null, is_test: false });
      } catch (e) {
        failures.push({ user_id: r.user_id, error: (e as Error).message });
        await admin.from("blog_campaign_sends").insert({ campaign_id: WT_CAMPAIGN_ID, user_id: r.user_id, email: r.email, status: "failed", error_message: (e as Error).message, is_test: false });
      }
      await new Promise((s) => setTimeout(s, 550));
    }
    return json({ mode, counts: { ...c, attempted: recips.length, sent: ok, failed: failures.length, remaining: remainingAfter }, failures });
  } catch (e) { return json({ error: (e as Error).message }, 500); }
});
