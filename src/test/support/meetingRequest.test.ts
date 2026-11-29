// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CALENDAR_NOTIFICATION_EMAIL, validateMeetingRequest } from '../../../supabase/functions/schedule-meeting/validation';

const now = new Date('2026-11-29T22:00:00.000Z');
const valid = {
  name: 'Jordan Example',
  email: 'Jordan@Example.com',
  phone: '(602) 555-0142',
  topic: 'Buying a food truck or trailer',
  details: 'I would like help choosing a trailer.',
  preferred_date: '2026-12-01',
  preferred_time: '10:00',
  preferred_at: '2026-12-01T17:00:00.000Z',
  time_zone: 'America/Phoenix',
  source: 'contact-meeting',
  page_url: 'https://vendibook.com/contact#meeting',
};

describe('meeting requests', () => {
  it('notifies the exact calendar inbox', () => {
    expect(CALENDAR_NOTIFICATION_EMAIL).toBe('calendar@updates.vendibook.com');
  });

  it('accepts a complete future weekday request and normalizes the email', () => {
    const result = validateMeetingRequest(valid, now);
    expect(result).toMatchObject({ data: { email: 'jordan@example.com', preferredDate: '2026-12-01', preferredTime: '10:00' } });
  });

  it.each(['name', 'email', 'phone', 'preferred_date', 'preferred_time'])('requires %s', (field) => {
    expect(validateMeetingRequest({ ...valid, [field]: '' }, now)).toHaveProperty('error');
  });

  it('rejects a past requested time', () => {
    expect(validateMeetingRequest({ ...valid, preferred_at: '2026-11-29T21:59:59.000Z' }, now)).toEqual({ error: 'Please choose a future date and time.' });
  });

  it('rejects weekends because the request is for the weekday team', () => {
    expect(validateMeetingRequest({ ...valid, preferred_date: '2026-11-29' }, now)).toEqual({ error: 'Please choose a weekday for your meeting request.' });
  });

  it('rejects malformed email addresses and phone numbers', () => {
    expect(validateMeetingRequest({ ...valid, email: 'not-an-email' }, now)).toHaveProperty('error');
    expect(validateMeetingRequest({ ...valid, phone: '123' }, now)).toHaveProperty('error');
  });
});
