import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { format } from 'date-fns';
import { CalendarClock, CheckCircle2, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { invokeEdge } from '@/lib/edge/invokeFunction';
import { trackFormSubmit } from '@/lib/analytics';
import { trackFormSubmitConversion } from '@/lib/gtagConversions';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
}

interface SavedMeeting {
  reference_code: string;
  follow_up_by: string;
  notification_sent: boolean;
}

const TOPICS = [
  'Buying a food truck or trailer',
  'Selling or listing equipment',
  'Renting a truck, trailer or space',
  'Hosting a rental',
  'Something else',
];

const fieldLabel = 'mb-2 block text-sm font-semibold text-foreground';
const fieldInput = 'h-12 text-base md:text-base';

export default function MeetingRequestDialog({ open, onOpenChange, initialName = '', initialEmail = '', initialPhone = '' }: Props) {
  const { user } = useAuth();
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState('10:00');
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<SavedMeeting | null>(null);
  const timeZone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time', []);

  useEffect(() => {
    if (!open) return;
    setName((current) => current || initialName || user?.user_metadata?.full_name || '');
    setEmail((current) => current || initialEmail || user?.email || '');
    setPhone((current) => current || initialPhone);
  }, [open, initialName, initialEmail, initialPhone, user]);

  const dateLabel = date ? format(date, 'EEEE, MMMM d, yyyy') : '';
  const timeLabel = useMemo(() => {
    const [hours, minutes] = time.split(':').map(Number);
    return format(new Date(2026, 0, 1, hours || 0, minutes || 0), 'h:mm a');
  }, [time]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!date) return setError('Please choose a preferred date.');
    if (!name.trim()) return setError('Please tell us your name.');
    if (!email.trim()) return setError('Please add your email address.');
    if (phone.replace(/\D/g, '').length < 10) return setError('Please add the best phone number to reach you.');

    const preferredAt = new Date(date);
    const [hours, minutes] = time.split(':').map(Number);
    preferredAt.setHours(hours, minutes, 0, 0);
    if (preferredAt.getTime() <= Date.now()) return setError('Please choose a future date and time.');

    setBusy(true);
    const { data, error: failed } = await invokeEdge<SavedMeeting>('schedule-meeting', {
      body: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        topic,
        details: details.trim(),
        preferred_date: format(date, 'yyyy-MM-dd'),
        preferred_time: time,
        preferred_at: preferredAt.toISOString(),
        time_zone: timeZone,
        source: 'contact-meeting',
        page_url: window.location.href,
      },
    }, { retries: 0, timeoutMs: 20000 });
    setBusy(false);

    if (failed || !data?.reference_code) {
      trackFormSubmit('contact_meeting_request', false, { error: 'submission_failed' });
      setError(failed || 'We couldn’t save your meeting request. Please try again.');
      return;
    }

    trackFormSubmit('contact_meeting_request', true);
    trackFormSubmitConversion({ form_type: 'contact' });
    setSaved(data);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next); }}>
      <DialogContent className="max-h-[92dvh] max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-8">
        {saved ? (
          <div className="mx-auto max-w-xl py-6 text-center" role="status">
            <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-secondary text-primary">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <DialogHeader className="text-center">
              <DialogTitle className="text-2xl">Your meeting request is in.</DialogTitle>
              <DialogDescription className="mx-auto max-w-md text-base leading-7">
                We’ll email <strong className="text-foreground">{email.trim()}</strong> to confirm {dateLabel} at {timeLabel} ({timeZone}). This time is not booked until the team confirms it.
              </DialogDescription>
            </DialogHeader>
            <p className="mt-5 rounded-xl border border-border bg-muted/50 p-4 text-sm leading-6 text-muted-foreground">
              Reference <strong className="text-foreground">{saved.reference_code}</strong> · Follow-up by {saved.follow_up_by}.
              {!saved.notification_sent && ' Your request is saved and visible to the team; the calendar inbox notification may be delayed.'}
            </p>
            <Button type="button" variant="cta" className="mt-6" onClick={() => onOpenChange(false)}>Done</Button>
          </div>
        ) : (
          <>
            <DialogHeader className="pr-8">
              <DialogTitle className="flex items-center gap-2 text-2xl">
                <CalendarClock className="h-6 w-6 text-primary" aria-hidden="true" />
                Request a 30-minute meeting
              </DialogTitle>
              <DialogDescription className="max-w-2xl text-sm leading-6">
                Choose a preferred weekday and time, then tell us how to reach you. We’ll email you to confirm; this form does not create a confirmed appointment.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={submit} noValidate className="mt-2 grid gap-7 lg:grid-cols-[minmax(300px,0.9fr)_minmax(320px,1.1fr)]">
              <div>
                <span className={fieldLabel}>Preferred date</span>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={[{ before: new Date() }, { dayOfWeek: [0, 6] }]}
                  className="rounded-2xl border border-border bg-card"
                  classNames={{ day_selected: 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' }}
                />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label>
                    <span className={fieldLabel}>Preferred time</span>
                    <Input type="time" step={1800} value={time} onChange={(event) => setTime(event.target.value)} required className={fieldInput} />
                  </label>
                  <div>
                    <span className={fieldLabel}>Your time zone</span>
                    <p className="flex min-h-12 items-center rounded-md border border-border bg-muted/50 px-3 text-sm text-muted-foreground">{timeZone}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block">
                  <span className={fieldLabel}>Your name</span>
                  <Input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={80} required className={fieldInput} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <label className="block">
                    <span className={fieldLabel}>Email</span>
                    <Input type="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" maxLength={120} required className={fieldInput} />
                  </label>
                  <label className="block">
                    <span className={fieldLabel}>Phone</span>
                    <Input type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" maxLength={30} required className={fieldInput} />
                  </label>
                </div>
                <label className="block">
                  <span className={fieldLabel}>What would you like to discuss?</span>
                  <select value={topic} onChange={(event) => setTopic(event.target.value)} className="flex h-12 w-full rounded-md border border-input bg-background px-4 text-base text-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring">
                    {TOPICS.map((option) => <option key={option}>{option}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className={fieldLabel}>Anything we should know? <span className="font-normal text-muted-foreground">(optional)</span></span>
                  <Textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1500} placeholder="Tell us about your purchase, listing, rental or launch." className="min-h-24 text-base md:text-base" />
                </label>
                {error && <p className="text-sm font-medium text-destructive" role="alert">{error}</p>}
                <Button type="submit" variant="cta" size="cta" disabled={busy} className="w-full">
                  {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <CalendarClock className="h-5 w-5" aria-hidden="true" />}
                  {busy ? 'Saving your request…' : 'Request this meeting'}
                </Button>
                <p className="text-xs leading-5 text-muted-foreground">
                  By sending this request, you ask Vendibook to contact you about the meeting by email or phone. This does not sign you up for marketing.
                </p>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
