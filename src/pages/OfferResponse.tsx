import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, ShieldCheck, Banknote, FileSignature, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

type View = {
  listing: { id: string; title: string; image: string | null; location: string } | null;
  buyer: string; amountCents: number; netCents: number; feePct: number;
  decision: 'accepted' | 'declined' | null; expired: boolean; already?: boolean; error?: string;
};

const usd = (c: number) => `$${(c / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

export default function OfferResponse() {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('t') ?? '');
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [choice, setChoice] = useState<'accepted' | 'declined'>(() =>
    new URLSearchParams(window.location.search).get('choice') === 'decline' ? 'declined' : 'accepted');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) { setError('This link is missing its private code. Open it again from your email.'); return; }
    supabase.functions.invoke('seller-offer-response', { body: { action: 'read', token } })
      .then(({ data, error: e }) => (e || data?.error) ? setError(data?.error ?? 'We could not open this offer. Please try again.') : setView(data));
  }, [token]);

  const submit = async () => {
    setSaving(true); setError(null);
    const { data, error: e } = await supabase.functions.invoke('seller-offer-response', { body: { action: 'respond', token, decision: choice, message: message.trim() || undefined } });
    setSaving(false);
    if (e || data?.error) setError(data?.error ?? 'Something went wrong saving your answer. Please try again.');
    else setView(data);
  };

  return (
    <main className="min-h-screen bg-[#08080a] text-white/90 px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Link to="/" className="text-sm text-white/50">Vendibook</Link>
        {error && <p role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm">{error}</p>}
        {!view && !error && <Loader2 className="mt-10 h-6 w-6 animate-spin text-white/50" aria-label="Loading" />}
        {view && (
          <section className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur">
            {view.listing?.image && <img src={view.listing.image} alt="" className="h-52 w-full object-cover" />}
            <div className="p-6">
              <p className="text-xs uppercase tracking-widest text-orange-400">Offer from {view.buyer}</p>
              <h1 className="mt-2 text-4xl font-bold text-white">{usd(view.amountCents)}</h1>
              <p className="mt-1 text-sm text-white/60">{view.listing?.title}</p>
              <p className="mt-4 text-sm text-white/70">You'd receive about <strong className="text-white">{usd(view.netCents)}</strong> after Vendibook's {view.feePct}% seller fee.</p>

              {view.decision ? (
                <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">{view.decision === 'accepted' ? 'Offer accepted — thank you!' : 'Offer declined.'}</p>
                  <p className="mt-1 text-sm text-white/70">{view.decision === 'accepted'
                    ? 'We’ll send the buyer a secure purchase link. You’ll hear from us as soon as payment is confirmed.'
                    : 'We’ll let the buyer know. Your listing stays live for other buyers.'}</p>
                </div>
              ) : view.expired ? (
                <p className="mt-6 text-sm text-white/70">This offer link has expired. Reply to our email and we’ll help.</p>
              ) : (
                <div className="mt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Your answer">
                    {(['accepted', 'declined'] as const).map((c) => (
                      <button key={c} type="button" role="radio" aria-checked={choice === c} onClick={() => setChoice(c)}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${choice === c ? (c === 'accepted' ? 'border-orange-500 bg-orange-500 text-white' : 'border-white/40 bg-white/10') : 'border-white/10 text-white/70'}`}>
                        {c === 'accepted' ? <><Check className="h-4 w-4" />Accept offer</> : <><X className="h-4 w-4" />Decline</>}
                      </button>
                    ))}
                  </div>
                  <label className="block text-sm text-white/70" htmlFor="offer-msg">Add a message for the buyer (optional)</label>
                  <Textarea id="offer-msg" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} rows={3}
                    className="bg-black/30 text-base" placeholder="e.g. Thanks! It's ready for pickup any day this week." />
                  <Button onClick={submit} disabled={saving} className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                    {saving ? 'Saving…' : choice === 'accepted' ? `Accept ${usd(view.amountCents)}` : 'Send my answer'}
                  </Button>
                </div>
              )}

              <ul className="mt-8 space-y-3 text-sm text-white/70">
                <li className="flex gap-3"><ShieldCheck className="h-5 w-5 shrink-0 text-orange-400" />The buyer pays Vendibook securely first. You never handle a card or chase a payment.</li>
                <li className="flex gap-3"><Banknote className="h-5 w-5 shrink-0 text-orange-400" />Payouts go to the method on file (PayPal, ACH bank transfer, or Venmo), typically within 24 hours of confirmed delivery.</li>
                <li className="flex gap-3"><FileSignature className="h-5 w-5 shrink-0 text-orange-400" />We guide you through signing over the title, including notarization options if your state needs it.</li>
              </ul>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
