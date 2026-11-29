import { useEffect, useState } from 'react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { Loader2, Mail, MessageSquare, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const reasons = ['Not using Vendibook', 'Could not find what I needed', 'Costs or fees', 'Technical problems', 'Privacy concerns', 'Other'];
export default function CloseAccountDialog({ open, onOpenChange, onClosed }: { open: boolean; onOpenChange: (open: boolean) => void; onClosed: () => Promise<void> }) {
  const [email, setEmail] = useState('');
  const [reason, setReason] = useState('');
  const [comments, setComments] = useState('');
  const [channel, setChannel] = useState<'email' | 'sms'>('email');
  const [sms, setSms] = useState<{ smsAvailable: boolean; maskedPhone?: string }>({ smsAvailable: false });
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    if (!open) return;
    setEmail(''); setReason(''); setComments(''); setCode(''); setSent(false); setError(''); setHref(null); setChannel('email');
    let current = true;
    supabase.functions.invoke('account-closure', { body: { action: 'options' } }).then(({ data }) => {
      if (current) setSms({ smsAvailable: data?.smsAvailable === true, maskedPhone: data?.maskedPhone });
    });
    return () => { current = false; };
  }, [open]);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setHref(null);
    try {
      const { data, error: failure } = await supabase.functions.invoke('account-closure', { body: sent
        ? { action: 'confirm', email, code }
        : { action: 'start', email, reason, comments, channel } });
      if (failure) {
        let details;
        if (failure instanceof FunctionsHttpError) details = await failure.context.json().catch(() => null);
        setHref(typeof details?.href === 'string' && details.href.startsWith('/') ? details.href : null);
        throw new Error(details?.error || 'Could not connect. Nothing has closed; try again.');
      }
      if (data?.closed) { await onClosed(); return; }
      if (data?.sent) { setSent(true); return; }
      throw new Error(data?.error || 'Nothing has closed. Please try again.');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <Dialog open={open} onOpenChange={value => { if (!busy) onOpenChange(value); }}>
    <DialogContent className="sale-light commerce-readable max-h-[90dvh] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{sent ? 'Verify and close your account' : 'Are you sure you want to go?'}</DialogTitle>
        <DialogDescription>{sent ? `Enter the code sent by ${channel === 'email' ? 'email' : 'text'} to confirm account closure.` : 'We’re sorry to see you leave. Tell us why, then verify your account to close it.'}</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-4">
        {!sent && <>
          <div className="space-y-2"><Label htmlFor="closure-reason">Reason for leaving</Label><Select value={reason} onValueChange={setReason} disabled={busy}><SelectTrigger id="closure-reason" className="text-base"><SelectValue placeholder="Select a reason" /></SelectTrigger><SelectContent>{reasons.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-2"><Label htmlFor="closure-comments">Comments (optional)</Label><Textarea id="closure-comments" value={comments} onChange={event => setComments(event.target.value)} maxLength={2000} className="text-base" disabled={busy} /></div>
        </>}
        <div className="space-y-2"><Label htmlFor="closure-email">Enter your account email</Label><Input id="closure-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required maxLength={254} className="text-base" disabled={busy || sent} /></div>
        {!sent && <fieldset className="space-y-2"><legend className="mb-2 text-sm font-medium">Verification method</legend><div className="flex gap-2">
          <Button type="button" variant={channel === 'email' ? 'secondary' : 'outline'} aria-pressed={channel === 'email'} onClick={() => setChannel('email')} disabled={busy}><Mail />Email</Button>
          <Button type="button" variant={channel === 'sms' ? 'secondary' : 'outline'} aria-pressed={channel === 'sms'} onClick={() => setChannel('sms')} disabled={busy || !sms.smsAvailable}><MessageSquare />Text</Button>
        </div><p className="text-sm text-muted-foreground">{sms.smsAvailable ? `Text goes to your verified number ${sms.maskedPhone}.` : 'Text requires a verified phone and active text consent. Email is available instead.'}</p></fieldset>}
        {sent && <div className="space-y-2"><Label htmlFor="closure-code">Verification code</Label><Input id="closure-code" inputMode="numeric" autoComplete="one-time-code" value={code} onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 8))} required minLength={6} maxLength={8} className="text-base" disabled={busy} autoFocus /><p className="text-sm text-muted-foreground">Code expires in 10 minutes. Submitting it confirms you want your account closed.</p></div>}
        <p className="text-sm text-muted-foreground">Open transactions, payouts, cases or uncancelled memberships must be resolved first. Closure removes access and listings; required financial and legal records are retained.</p>
        {error && <div role="alert" className="space-y-2 text-sm text-destructive"><p>{error}</p>{href && <Button variant="link" asChild><a href={href}>Review outstanding activity</a></Button>}</div>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>Keep my account</Button>
          <Button type="submit" variant={sent ? 'destructive' : 'default'} disabled={busy || !email || (!sent && !reason) || (sent && code.length < 6)}>{busy ? <Loader2 className="animate-spin" /> : <ShieldCheck />}{busy ? 'Please wait…' : sent ? 'Confirm and close account' : 'Send verification code'}</Button>
        </div>
        {sent && <Button type="button" variant="link" disabled={busy} onClick={() => { setSent(false); setCode(''); setError(''); }}>Change method or request a new code</Button>}
      </form>
    </DialogContent>
  </Dialog>;
}