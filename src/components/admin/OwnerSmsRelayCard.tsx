import { useCallback, useEffect, useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { invokeEdge } from '@/lib/edge/invokeFunction';

type RelayStatus = {
  enabled: boolean;
  verified: boolean;
  owner_last4: string;
  verification_pending: boolean;
};

export default function OwnerSmsRelayCard() {
  const [status, setStatus] = useState<RelayStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const { data, error: failed } = await invokeEdge<RelayStatus>('owner-sms-relay', { body: { action: 'status' } }, { retries: 0 });
    if (failed) setError(failed);
    else if (data) { setStatus(data); setError(''); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const action = async (name: string, extra: Record<string, unknown> = {}) => {
    setBusy(true); setMessage(''); setError('');
    const { data, error: failed } = await invokeEdge<{ message?: string }>('owner-sms-relay', {
      body: { action: name, ...extra },
    }, { retries: 0 });
    setBusy(false);
    if (failed) setError(failed);
    else {
      setMessage(data?.message ?? (name === 'set_enabled' ? 'Relay setting updated.' : 'Done.'));
      if (name === 'verify') setCode('');
      await load();
    }
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4" aria-labelledby="owner-relay-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="owner-relay-title" className="flex items-center gap-2 text-base font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" aria-hidden /> Owner SMS relay
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {status ? `Verified-owner alerts for the number ending ${status.owner_last4}. ` : 'Checking private relay settings… '}
            Customer replies always come from Vendibook’s support line and use exact references: <code className="text-foreground">REPLY &lt;reference&gt; &lt;message&gt;</code>.
          </p>
          {status && <p className="mt-1 text-xs text-muted-foreground">{status.verified ? 'Owner number verified.' : 'Verification required before this relay can be enabled.'}</p>}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">{status?.enabled ? 'Enabled' : 'Disabled'}</span>
          <Switch
            aria-label="Enable owner SMS relay"
            checked={status?.enabled ?? false}
            disabled={busy || !status?.verified}
            onCheckedChange={(enabled) => void action('set_enabled', { enabled })}
          />
        </div>
      </div>

      {status && !status.verified && (
        <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => void action('send_verification')}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> : null}
            {status.verification_pending ? 'Send a new code' : 'Send verification code'}
          </Button>
          <label className="min-w-40 flex-1 sm:max-w-56">
            <span className="mb-1 block text-xs font-medium text-foreground">6-digit code</span>
            <Input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} className="text-base md:text-sm" />
          </label>
          <Button type="button" size="sm" disabled={busy || code.length !== 6} onClick={() => void action('verify', { code })}>Verify number</Button>
        </div>
      )}
      {message && <p role="status" className="mt-3 text-sm text-muted-foreground">{message}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </section>
  );
}
