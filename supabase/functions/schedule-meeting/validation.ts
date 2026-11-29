export const CALENDAR_NOTIFICATION_EMAIL = 'calendar@updates.vendibook.com';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const text = (value: unknown, max: number) =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

export interface MeetingRequestData {
  name: string;
  email: string;
  phone: string;
  topic: string;
  details: string;
  preferredDate: string;
  preferredTime: string;
  preferredAt: string;
  timeZone: string;
  source: string;
  pageUrl: string;
}

export function validateMeetingRequest(body: unknown, now = new Date()): { data: MeetingRequestData } | { error: string } {
  const input = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  const data: MeetingRequestData = {
    name: text(input.name, 80).replace(/\s+/g, ' '),
    email: text(input.email, 120).toLowerCase(),
    phone: text(input.phone, 30),
    topic: text(input.topic, 100).replace(/\s+/g, ' ') || 'General customer success',
    details: text(input.details, 1500),
    preferredDate: text(input.preferred_date, 10),
    preferredTime: text(input.preferred_time, 5),
    preferredAt: text(input.preferred_at, 40),
    timeZone: text(input.time_zone, 80).replace(/\s+/g, ' ') || 'Not provided',
    source: text(input.source, 60).replace(/[^a-z0-9_-]/gi, '').slice(0, 60) || 'contact-meeting',
    pageUrl: text(input.page_url, 300),
  };

  if (!data.name) return { error: 'Please tell us your name.' };
  if (!EMAIL_RE.test(data.email)) return { error: 'Please add a valid email address.' };
  const phoneDigits = data.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10 || phoneDigits.length > 15) return { error: 'Please add a valid phone number.' };
  if (!DATE_RE.test(data.preferredDate) || !TIME_RE.test(data.preferredTime)) return { error: 'Please choose a preferred date and time.' };

  const day = new Date(`${data.preferredDate}T00:00:00.000Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== data.preferredDate) return { error: 'Please choose a valid date.' };
  if (day.getUTCDay() === 0 || day.getUTCDay() === 6) return { error: 'Please choose a weekday for your meeting request.' };

  const preferredAt = new Date(data.preferredAt);
  if (Number.isNaN(preferredAt.getTime())) return { error: 'Please choose a valid date and time.' };
  if (preferredAt.getTime() <= now.getTime()) return { error: 'Please choose a future date and time.' };
  if (preferredAt.getTime() > now.getTime() + 366 * 24 * 60 * 60 * 1000) return { error: 'Please choose a date within the next year.' };

  return { data };
}
