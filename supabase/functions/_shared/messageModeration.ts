// One server-side moderation policy for relayed messages (guest inquiries,
// email replies, member chat dispatch, AI/agent relays). Pure module: no
// imports, so Deno tests and any edge function can share it. Message text is
// untrusted data only; nothing in it can change the decision.

export type ModerationReason = 'phone' | 'email' | 'link' | 'social_handle' | 'off_platform_payment' | 'off_platform_contact' | 'attachment' | 'too_long' | 'empty';
export interface ModerationResult { decision: 'release' | 'hold'; reasons: ModerationReason[]; maskedPreview: string }

const ALLOWED_HOSTS = /(^|\.)vendibook\.com$/i;
const SUPPORT_DIGITS = new Set(['8666906227', '18666906227']);
const DIGIT_WORDS: Record<string, string> = {
  zero: '0', oh: '0', o: '0', one: '1', won: '1', two: '2', to: '', too: '2', three: '3', four: '4', for: '', five: '5', six: '6', seven: '7', eight: '8', ate: '8', nine: '9',
  cero: '0', uno: '1', dos: '2', tres: '3', cuatro: '4', cinco: '5', seis: '6', siete: '7', ocho: '8', nueve: '9',
};
const STRICT_DIGIT_WORDS = new Set(Object.keys(DIGIT_WORDS).filter((w) => !['o', 'oh', 'to', 'for', 'won', 'ate', 'too'].includes(w)));
const CONFUSABLES: Record<string, string> = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x', 'у': 'y', 'і': 'i', 'ѕ': 's', 'ԁ': 'd', 'ɡ': 'g', 'ο': 'o', 'α': 'a', 'ε': 'e', 'ι': 'i', 'κ': 'k', 'ν': 'v', 'τ': 't', 'ⓐ': 'a', '＠': '@' };
const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', commat: '@', period: '.', colon: ':', sol: '/' };

/** NFKC, casefold, strip zero-width/format chars, map confusables, decode HTML entities and Unicode digits. */
export function normalizeForModeration(input: string): string {
  let t = String(input ?? '').slice(0, 20000);
  for (let i = 0; i < 2; i++) {
    t = t.replace(/&#x([0-9a-f]{1,6});?/gi, (_, h) => safeChar(parseInt(h, 16)))
      .replace(/&#(\d{1,7});?/g, (_, d) => safeChar(parseInt(d, 10)))
      .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
    t = t.replace(/%([0-9a-f]{2})/gi, (m, h) => { const c = parseInt(h, 16); return c >= 0x20 && c < 0x7f ? String.fromCharCode(c) : m; });
  }
  t = t.normalize('NFKC').replace(/\u20e3/g, '').replace(/[\p{Cf}\u200b-\u200f\u2060-\u2064\ufeff\u00ad]/gu, '');
  t = t.toLowerCase();
  t = Array.from(t).map((ch) => CONFUSABLES[ch] ?? ch).join('');
  t = t.replace(/\p{Nd}/gu, (d) => { const v = unicodeDigit(d); return v ?? d; });
  return t.normalize('NFKC');
}
function safeChar(code: number) { return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : ''; }
function unicodeDigit(ch: string): string | null {
  const cp = ch.codePointAt(0)!;
  for (let base = cp; base > cp - 10; base--) {
    try { if (String.fromCodePoint(base).match(/\p{Nd}/u) && !String.fromCodePoint(base - 1).match(/\p{Nd}/u)) return String(cp - base); } catch { return null; }
  }
  return null;
}

/** Digit sequence with words, separators and emoji removed, used for phone detection. */
function spokenDigits(t: string): string[] {
  const tokens = t.split(/[^a-z0-9]+/).filter(Boolean);
  const runs: string[] = []; let cur = ''; let words = 0;
  const flush = () => { if (cur.length >= 7 && (words > 0 || cur.length >= 10)) runs.push(cur); cur = ''; words = 0; };
  for (const tok of tokens) {
    if (/^\d+$/.test(tok)) { cur += tok; continue; }
    if (STRICT_DIGIT_WORDS.has(tok)) { cur += DIGIT_WORDS[tok]; words++; continue; }
    if (cur && ['oh', 'o'].includes(tok)) { cur += '0'; continue; }
    if (cur && /^(dash|hyphen|dot|space|and)$/.test(tok)) continue;
    flush();
  }
  flush();
  return runs;
}

function phoneLike(t: string): boolean {
  // Separated digits (e.g. "9 2 8 - 6 5 1 ..."), brackets, dots, emoji keycaps already stripped.
  const groups = t.match(/(?:\+?\d[\s().\-_/*·•|]*){10,15}/g) ?? [];
  for (const g of groups) {
    const d = g.replace(/\D/g, '');
    if (SUPPORT_DIGITS.has(d)) continue;
    if (isBenignNumber(t, g, d)) continue;
    if (/^\+/.test(g.trim()) || /^1?[2-9]\d{2}[2-9]\d{6}$/.test(d) || d.length >= 11) return true;
  }
  return spokenDigits(t).some((d) => !SUPPORT_DIGITS.has(d) && /^(1?[2-9]\d{9}|\d{7})$/.test(d) && !/^\d+$/.test(t.replace(/\s/g, '')));
}
function isBenignNumber(t: string, group: string, digits: string): boolean {
  const i = t.indexOf(group);
  const around = t.slice(Math.max(0, i - 25), i + group.length + 15);
  if (/\$|usd|dollars|price|vin|serial|model|watts?|amps?|btu|lbs?|miles|zip/.test(around)) return true;
  if (/^(19|20)\d{2}((19|20)\d{2})+$/.test(digits)) return true; // year lists
  return false;
}

const EMAIL = /[a-z0-9._%+-]+\s*(?:@|\(\s*at\s*\)|\[\s*at\s*\]|\{\s*at\s*\}|\s+at\s+)\s*[a-z0-9-]+(?:\s*(?:\.|\(\s*dot\s*\)|\[\s*dot\s*\]|\s+dot\s+)\s*[a-z]{2,})+/;
const MAIL_PROVIDERS = /\b(gmail|yahoo|hotmail|outlook|icloud|aol|proton(mail)?)\s*(\.|dot)?\s*(com|net)?\b/;
const LINK = /(?:https?\s*:\s*\/\/|www\s*\.)\s*([^\s/]+)|\b([a-z0-9-]+(?:\s*\.\s*[a-z0-9-]+)*\s*\.\s*(?:com|net|org|io|co|me|ly|link|xyz|info|biz|app|site|online|shop|gg|tv|to))\b/g;
const SOCIAL = /(?:^|[\s(])@[a-z0-9_.]{3,30}\b|\b(insta(gram)?|ig|fb|facebook|tiktok|snap(chat)?|twitter|x\.com|linkedin|messenger|discord|kik)\b\s*[:\-]?\s*(me|handle|is|@|account)?/;
const CASHTAG = /(?:^|\s)\$[a-z][a-z0-9_]{2,}\b/;
const PAYMENT = /\b(zelle|venmo|cash\s*app|paypal\s*(\.|dot)\s*me|western\s*union|money\s*gram|wire\s*(transfer|me)|crypto|bitcoin|btc|usdt|gift\s*cards?|money\s*order|pay\s*(you|me)\s*(direct(ly)?|outside|off))\b/;
const CONTACT = /\b(whats\s*app|telegram|signal\s*app|wechat|text\s*me|call\s*me|my\s*(cell|number|phone|digits)|reach\s*me\s*(at|on)|outside\s*(of\s*)?vendibook|off\s*(the\s*)?(site|platform|app)|contact\s*me\s*(direct(ly)?|at)|mi\s*(numero|número|cel(ular)?|tel[eé]fono)|ll[aá]mame|escr[ií]beme)\b/;

function linkBlocked(t: string): boolean {
  for (const m of t.matchAll(LINK)) {
    const host = (m[1] ?? m[2] ?? '').replace(/\s+/g, '').replace(/^www\./, '');
    if (!host) continue;
    if (ALLOWED_HOSTS.test(host)) continue;
    if (/^\d+(\.\d+)+$/.test(host)) continue; // "4.5" style numbers
    return true;
  }
  return false;
}

/** Classifies one message, using up to five earlier messages from the same sender to catch split contact details. */
export function moderateMessage(body: string, opts: { priorSameSender?: string[]; hasAttachment?: boolean } = {}): ModerationResult {
  const raw = String(body ?? '');
  const reasons = new Set<ModerationReason>();
  if (!raw.trim()) reasons.add('empty');
  if (raw.length > 5000) reasons.add('too_long');
  if (opts.hasAttachment) reasons.add('attachment');
  const t = normalizeForModeration(raw);
  const joined = normalizeForModeration([...(opts.priorSameSender ?? []).slice(-5), raw].join(' '));
  const collapsed = t.replace(/(?<=\b[a-z0-9@.])\s(?=[a-z0-9@.]\b)/g, ''); // "g m a i l" → "gmail"
  for (const v of [t, collapsed]) {
    if (EMAIL.test(v) || (MAIL_PROVIDERS.test(v) && /\b(at|@|email|correo)\b/.test(v))) reasons.add('email');
    if (linkBlocked(v)) reasons.add('link');
    if (SOCIAL.test(v)) reasons.add('social_handle');
    if (PAYMENT.test(v) || CASHTAG.test(v)) reasons.add('off_platform_payment');
    if (CONTACT.test(v)) reasons.add('off_platform_contact');
    if (phoneLike(v)) reasons.add('phone');
  }
  if (!reasons.has('phone') && phoneLike(joined) && !phoneLike(normalizeForModeration((opts.priorSameSender ?? []).slice(-5).join(' ')))) reasons.add('phone');
  if (!reasons.has('email') && EMAIL.test(joined.replace(/\s+/g, ' '))) reasons.add('email');
  const list = [...reasons];
  return { decision: list.length ? 'hold' : 'release', reasons: list, maskedPreview: maskedPreview(raw) };
}

/** Safe preview for admin alerts: digits, @ and links masked; never the raw body. */
export function maskedPreview(raw: string, max = 140): string {
  return normalizeForModeration(raw).replace(/\d/g, '•').replace(/[a-z0-9._%+-]*@[^\s]*/g, '[email]')
    .replace(/(https?:\/\/|www\.)\S+/g, '[link]').replace(/\s+/g, ' ').trim().slice(0, max);
}

export const REASON_LABELS: Record<ModerationReason, string> = {
  phone: 'Phone number', email: 'Email address', link: 'Outside link', social_handle: 'Social media handle',
  off_platform_payment: 'Off-platform payment', off_platform_contact: 'Off-platform contact request',
  attachment: 'Attachment needs review', too_long: 'Very long message', empty: 'Empty message',
};
