export const RADII = [10, 25, 50, 100, 250] as const;
export const LIMITS = { memberMinute: 1, memberDay: 3, globalDay: 100, searches: 2, resultsPerSearch: 5, pages: 8, pageCharacters: 6000, candidates: 8, horizonDays: 90, outputTokens: 4000 } as const;
export type Point = { latitude: number; longitude: number; city?: string; state?: string };
export type SearchInput = { radiusMiles: number; location?: string; point?: Point };
export type Source = { url: string; text: string };
export type Candidate = {
  name: string; date: string; venue: string; sourceUrl: string;
  primaryOrganizer: boolean; organizerEvidence: string; dateEvidence: string;
  venueEvidence: string; foodVendorEvidence: string; accepting: boolean;
  vendorEvidence: string; deadline: string | null; deadlineEvidence: string;
  closed: boolean; closedEvidence: string; feeUsd: number | null; feeEvidence: string;
  attendance?: number | null; attendanceEvidence?: string; vendorCount?: number | null; vendorCountEvidence?: string;
  reportedVendorSalesUsd?: number | null; salesEvidence?: string; earningsSourceUrl?: string | null;
  earningsSourceType?: 'organizer' | 'vendor_report' | null; earningsAttributionEvidence?: string; reportedBy?: string;
  metricsOccurrenceDate?: string | null; metricsDateEvidence?: string;
};
export type Event = { name: string; date: string; venue: string; distanceMiles: number; sourceUrl: string; vendorStatus: string; feeUsd: number | null;
  city?: string | null; state?: string | null;
  attendance?: number | null; vendorCount?: number | null; reportedVendorSalesUsd?: number | null; earningsSourceUrl?: string | null; checkedAt?: string;
};
export class SearchError extends Error {
  constructor(public status: number, public code: string, message: string, public providerStatus?: number) { super(message); }
}
export function validateInput(value: unknown): SearchInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new SearchError(400, 'invalid_input', 'Provide a city/ZIP or coordinates and a search radius.');
  const v = value as Record<string, unknown>;
  if (Object.keys(v).some(k => !['location', 'latitude', 'longitude', 'radiusMiles'].includes(k))) throw new SearchError(400, 'invalid_input', 'Unexpected search field.');
  if (typeof v.radiusMiles !== 'number' || !RADII.some(r => r === v.radiusMiles)) throw new SearchError(400, 'invalid_radius', 'Radius must be 10, 25, 50, 100, or 250 miles.');
  const hasCoordinates = v.latitude !== undefined || v.longitude !== undefined;
  if (hasCoordinates) {
    if (v.location !== undefined || typeof v.latitude !== 'number' || typeof v.longitude !== 'number' || !Number.isFinite(v.latitude) || !Number.isFinite(v.longitude) || Math.abs(v.latitude) > 90 || Math.abs(v.longitude) > 180) throw new SearchError(400, 'invalid_coordinates', 'Provide valid latitude and longitude, without a location field.');
    return { radiusMiles: v.radiusMiles, point: { latitude: v.latitude, longitude: v.longitude } };
  }
  if (typeof v.location !== 'string' || v.location.trim().length < 2 || v.location.length > 120 || /[\r\n<>\x00-\x1f]/.test(v.location)) throw new SearchError(400, 'invalid_location', 'Enter a city and state or ZIP (2–120 characters).');
  return { radiusMiles: v.radiusMiles, location: v.location.trim() };
}
export function distanceMiles(a: Point, b: Point): number {
  const rad = Math.PI / 180;
  const s = Math.sin((b.latitude - a.latitude) * rad / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin((b.longitude - a.longitude) * rad / 2) ** 2;
  return 3958.7613 * 2 * Math.asin(Math.sqrt(Math.min(1, s)));
}
export const normalize = (s: string) => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u2013\u2014]/g, '-').replace(/\s+/g, ' ').trim();
export const quoted = (source: Source, evidence: unknown): evidence is string => typeof evidence === 'string' && evidence.trim().length >= 8 && normalize(source.text).includes(normalize(evidence));
const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
export function validDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date;
}
export function evidenceHasDate(evidence: string, date: string): boolean {
  if (!validDate(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const text = normalize(evidence);
  if (new RegExp(`\\b${date}\\b`).test(text)) return true;
  if (new RegExp(`\\b0?${m}[/-]0?${d}[/-]${y}\\b`).test(text)) return true;
  const month = months[m - 1];
  if (!month) return false;
  const monthPattern = `(?:${month}|${month.slice(0, 3)}\\.?)`;
  // Explicit month, day and year must belong to this quoted occurrence, not inferred recurrence.
  return new RegExp(`\\b${monthPattern}\\s+0?${d}(?:st|nd|rd|th)?(?:\\s*-\\s*\\d{1,2})?\\s*,?\\s*${y}\\b`).test(text)
    || new RegExp(`\\b0?${d}(?:st|nd|rd|th)?\\s+${monthPattern}\\s*,?\\s*${y}\\b`).test(text);
}
export function publicHttps(raw: string): string | null {
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443') || !host.includes('.') || host.includes(':') || /^(\d+\.){3}\d+$/.test(host) || /(?:^|\.)(localhost|local|internal|test|invalid)$/.test(host)) return null;
    u.hash = '';
    return u.toString();
  } catch { return null; }
}
export function vettedCandidate(c: Candidate, sources: Source[], now: Date): Candidate | null {
  if (!c || typeof c !== 'object' || typeof c.sourceUrl !== 'string' || typeof c.date !== 'string') return null;
  const url = publicHttps(c.sourceUrl);
  const source = sources.find(s => publicHttps(s.url) === url);
  if (!url || !source || c.primaryOrganizer !== true || !quoted(source, c.organizerEvidence) || !/organiz|host|operat|present|our (?:market|festival|event)/i.test(c.organizerEvidence) || !quoted(source, c.dateEvidence) || !evidenceHasDate(c.dateEvidence, c.date)) return null;
  if (/\b(eventbrite|allevents|facebook|instagram|10times|festivalnet|fairsandfestivals|visit[^.]*)\./i.test(new URL(url).hostname)) return null;
  const today = now.toISOString().slice(0, 10);
  const end = new Date(now.getTime() + LIMITS.horizonDays * 86400000).toISOString().slice(0, 10);
  if (c.date <= today || c.date > end || !quoted(source, c.venueEvidence) || !quoted(source, c.foodVendorEvidence) || !/food|truck|mobile kitchen/i.test(c.foodVendorEvidence)) return null;
  if (typeof c.name !== 'string' || c.name.trim().length < 3 || c.name.length > 180 || !normalize(source.text).includes(normalize(c.name)) || typeof c.venue !== 'string' || c.venue.length < 8 || c.venue.length > 250 || !normalize(source.text).includes(normalize(c.venue))) return null;
  if (c.closed === true && quoted(source, c.closedEvidence)) return null;
  let accepting = c.accepting === true && quoted(source, c.vendorEvidence) && /food|truck/i.test(c.vendorEvidence) && /accept|apply|application|register|inviting|seeking/i.test(c.vendorEvidence) && !/closed|sold out|not accepting|deadline passed/i.test(c.vendorEvidence);
  if (c.deadline !== null && (!quoted(source, c.deadlineEvidence) || !evidenceHasDate(c.deadlineEvidence, c.deadline) || c.deadline < today)) accepting = false;
  let fee = c.feeUsd;
  if (typeof fee !== 'number' || !Number.isFinite(fee) || fee < 0 || !quoted(source, c.feeEvidence) || !/food|truck/i.test(c.feeEvidence) || !/fee|cost|charge|price/i.test(c.feeEvidence) || /starting|from |deposit|ticket|admission|range|\\$\d+\s*[-–]/i.test(c.feeEvidence) || !new RegExp(`(?:\\$|USD\\s*)${String(fee).replace('.', '\\.').replace(/,/g, ',?')}(?:\\.00)?(?!\\d|\\.\\d)`, 'i').test(c.feeEvidence)) fee = null;
  return { ...c, sourceUrl: url, accepting, feeUsd: fee };
}
export function dedupEvents(events: Event[]): Event[] {
  const seen = new Set<string>();
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.distanceMiles - b.distanceMiles).filter(e => {
    const key = `${normalize(e.name)}|${e.date}|${normalize(e.venue)}`;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}