import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, MessageSquareText, RefreshCw, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AdminSectionNav from "@/components/admin/AdminSectionNav";
import OwnerSmsRelayCard from "@/components/admin/OwnerSmsRelayCard";
import SEO from "@/components/SEO";
import { invokeEdge } from "@/lib/edge/invokeFunction";
import { cn } from "@/lib/utils";

type Thread = {
  phone: string;
  last_text: string;
  last_at: string;
  count: number;
  last_reply_at: string | null;
  needs_reply: boolean;
  unread: boolean;
  action_needed: boolean;
  delivery_status: string | null;
  customer_name: string | null;
  listing_title: string | null;
  booking_id: string | null;
  ticket_reference: string | null;
};
type Message = { id: string; from: "customer" | "vendibook"; text: string; at: string; status?: string; delivery_status?: string | null };
type ThreadDetail = {
  phone: string;
  ticket: { id: string; reference_code: string; status: string } | null;
  customer: { name: string; verified: boolean } | null;
  listing: { id: string; title: string | null } | null;
  booking: { id: string; status: string | null } | null;
  messages: Message[];
};

const pretty = (e164: string) => {
  const d = e164.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : e164;
};
const fullDate = (iso: string) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
const when = (iso: string) => new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const statusText = (value?: string | null) => value ? value.replace(/_/g, " ") : "";

/** Admin → Texts: private support conversations from the existing Twilio logs. */
const AdminTexts = () => {
  const [params, setParams] = useSearchParams();
  const selected = params.get("phone");
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [detail, setDetail] = useState<ThreadDetail | null>(null);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");

  const loadThreads = useCallback(async () => {
    const { data, error: e } = await invokeEdge<{ threads: Thread[] }>("admin-phone-actions", { body: { action: "texts_inbox", search } });
    if (e) setError(e);
    else { setError(""); setThreads(data?.threads ?? []); }
  }, [search]);
  const loadThread = useCallback(async (phone: string) => {
    const { data, error: e } = await invokeEdge<ThreadDetail>("admin-phone-actions", { body: { action: "text_thread", phone } });
    if (e) setError(e);
    else {
      setError(""); setDetail(data);
      void loadThreads();
    }
  }, [loadThreads]);

  useEffect(() => {
    const start = window.setTimeout(() => void loadThreads(), 250);
    const refresh = window.setInterval(() => void loadThreads(), 30000);
    return () => { window.clearTimeout(start); window.clearInterval(refresh); };
  }, [loadThreads]);
  useEffect(() => {
    setDetail(null); setNotice("");
    if (!selected) return;
    void loadThread(selected);
    const t = window.setInterval(() => void loadThread(selected), 20000);
    return () => window.clearInterval(t);
  }, [selected, loadThread]);

  const waiting = useMemo(() => threads?.filter((t) => t.action_needed).length ?? 0, [threads]);
  const unread = useMemo(() => threads?.filter((t) => t.unread).length ?? 0, [threads]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected || draft.trim().length < 2) return;
    const text = draft.trim();
    setSending(true); setNotice("");
    setDetail((d) => d ? { ...d, messages: [...d.messages, { id: `local-${Date.now()}`, from: "vendibook", text, at: new Date().toISOString(), status: "sending", delivery_status: "sending" }] } : d);
    const { data, error: err } = await invokeEdge<{ message: string }>("admin-phone-actions", {
      body: { action: "text", to_phone: selected, ticket_id: detail?.ticket?.id, message: text, idempotency_key: crypto.randomUUID() },
    }, { retries: 0 });
    setSending(false);
    if (err) { setNotice(err); await loadThread(selected); return; }
    setDraft(""); setNotice(data?.message ?? "Sent.");
    await Promise.all([loadThread(selected), loadThreads()]);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <SEO title="Texts | Vendibook Admin" description="Admin-only support text inbox." noindex />
      <AdminSectionNav />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Texts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Private support conversations for (866) 690-6227. {waiting > 0 && <strong className="text-foreground">{waiting} need action.</strong>} {unread > 0 && <strong className="text-foreground"> {unread} unread.</strong>}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { void loadThreads(); if (selected) void loadThread(selected); }}>
          <RefreshCw className="h-4 w-4 mr-2" aria-hidden /> Refresh
        </Button>
      </div>
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-6">
        <OwnerSmsRelayCard />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[340px_1fr]">
        <div>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 text-base md:text-sm" placeholder="Search phone, customer, message…" aria-label="Search text conversations" />
          </div>
          <nav aria-label="Conversations" className="rounded-xl border border-border bg-card overflow-hidden">
            {threads === null ? (
              <p className="p-4 text-sm text-muted-foreground"><Loader2 className="inline h-4 w-4 animate-spin mr-2" aria-hidden />Loading…</p>
            ) : threads.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">{search ? "No conversations match that search." : "No support texts are recorded yet."}</p>
            ) : threads.map((t) => (
              <button key={t.phone} type="button" onClick={() => setParams({ phone: t.phone })}
                className={cn("w-full text-left px-4 py-3 border-b border-border last:border-0 hover:bg-muted/50 transition-colors", selected === t.phone && "bg-primary/5")}
                aria-current={selected === t.phone}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{pretty(t.phone)}</span>
                  <span className="text-xs text-muted-foreground" title={fullDate(t.last_at)}>{when(t.last_at)}</span>
                </div>
                {(t.customer_name || t.listing_title) && <p className="mt-0.5 text-xs text-foreground">{[t.customer_name, t.listing_title].filter(Boolean).join(" · ")}</p>}
                <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{t.last_text}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {t.unread && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">Unread</span>}
                  {t.action_needed && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Action needed</span>}
                  {t.delivery_status && t.last_text.startsWith("You:") && <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{statusText(t.delivery_status)}</span>}
                </div>
              </button>
            ))}
          </nav>
        </div>

        <section className="rounded-xl border border-border bg-card flex flex-col min-h-[420px]" aria-label="Conversation">
          {!selected ? (
            <div className="m-auto text-center text-sm text-muted-foreground p-6">
              <MessageSquareText className="mx-auto mb-2 h-6 w-6" aria-hidden /> Pick a conversation.
            </div>
          ) : (
            <>
              <header className="border-b border-border px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-foreground">{pretty(selected)}</p>
                  {detail?.customer && <p className="text-xs text-foreground">{detail.customer.name}{detail.customer.verified ? " · verified customer" : ""}</p>}
                  {detail?.ticket && <p className="text-xs text-muted-foreground">Ticket {detail.ticket.reference_code} · {detail.ticket.status.replace(/_/g, " ")}</p>}
                  {detail?.listing && <p className="text-xs text-muted-foreground">Listing: {detail.listing.title ?? detail.listing.id}</p>}
                  {detail?.booking && <p className="text-xs text-muted-foreground">Booking {detail.booking.id.slice(0, 8)} · {statusText(detail.booking.status)}</p>}
                </div>
                <a className="text-sm text-primary hover:underline" href={`tel:${selected}`}>Call</a>
              </header>
              <ol className="flex-1 overflow-y-auto p-5 space-y-3 max-h-[60vh]">
                {!detail ? <li className="text-sm text-muted-foreground"><Loader2 className="inline h-4 w-4 animate-spin mr-2" aria-hidden />Loading…</li>
                  : detail.messages.length === 0 ? <li className="text-sm text-muted-foreground">No messages in this conversation.</li>
                    : detail.messages.map((m) => (
                      <li key={m.id} className={cn("max-w-[85%] rounded-2xl px-4 py-2 text-sm", m.from === "customer" ? "bg-muted text-foreground" : "ml-auto bg-primary text-primary-foreground")}>
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        <p title={fullDate(m.at)} className={cn("mt-1 text-[11px]", m.from === "customer" ? "text-muted-foreground" : "text-primary-foreground/80")}>
                          {when(m.at)}{(m.delivery_status || m.status) ? ` · ${statusText(m.delivery_status || m.status)}` : ""}
                        </p>
                      </li>
                    ))}
              </ol>
              <form onSubmit={send} className="border-t border-border p-4 space-y-2">
                <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={600} rows={3} placeholder="Write a reply…" aria-label="Reply" className="text-base md:text-sm" />
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">Consent and STOP rules are checked before every reply. Sent from (866) 690-6227.</p>
                  <Button type="submit" disabled={sending || draft.trim().length < 2}>
                    {sending ? <Loader2 className="h-4 w-4 animate-spin mr-2" aria-hidden /> : <Send className="h-4 w-4 mr-2" aria-hidden />} Send
                  </Button>
                </div>
                {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminTexts;
