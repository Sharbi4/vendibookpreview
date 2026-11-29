import { evidenceHasDate, normalize, publicHttps, quoted, validDate, type Candidate, type Source } from './validation.ts';
const uncertain = /estimate|expect|project|forecast|anticipat|potential|capacity|up to|more than|at least|approximately|\babout\b|\bnearly\b|\bover\b|average|per.vendor|earnings guarantee|profit|net income/i;
function numericEvidence(value: unknown, evidence: string, currency = false): value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1_000_000_000 || (!currency && !Number.isInteger(value)) || (currency && Math.abs(value*100-Math.round(value*100))>0.000001)) return false;
  const digits = String(value).replace('.', '\\.');
  const grouped = value.toLocaleString('en-US', { maximumFractionDigits: 2 }).replace('.', '\\.');
  const amount = `(?:${digits}|${grouped})`;
  return new RegExp(currency ? `(?:\\$|USD\\s*)${amount}(?:\\.00)?(?![\\d,.])` : `(?<![\\d,.])${amount}(?![\\d,.])`, 'i').test(evidence);
}
export function verifiedEventMetrics(c: Candidate, sources: Source[], now: Date) {
  const output: { attendance: number | null; vendorCount: number | null; reportedVendorSalesUsd: number | null; earningsSourceUrl: string | null; checkedAt: string } = {
    attendance: null, vendorCount: null, reportedVendorSalesUsd: null, earningsSourceUrl: null, checkedAt: now.toISOString(),
  };
  const organizer = sources.find(s => publicHttps(s.url) === publicHttps(c.sourceUrl));
  const occurrence = c.metricsOccurrenceDate;
  // Statistics must be explicitly dated reports for this named festival, never a forecast of the upcoming occurrence.
  if (!organizer || typeof occurrence !== 'string' || !validDate(occurrence) || occurrence > now.toISOString().slice(0, 10)) return output;
  const namesEvent = (source: Source, evidence: unknown): evidence is string => quoted(source, evidence) && normalize(evidence).includes(normalize(c.name));
  const dateProven = (source: Source) => namesEvent(source, c.metricsDateEvidence) && evidenceHasDate(c.metricsDateEvidence, occurrence);
  if (dateProven(organizer)) {
    const attendance = c.attendanceEvidence;
    if (namesEvent(organizer, attendance) && /attend|visitor|people/i.test(attendance) && !uncertain.test(attendance) && numericEvidence(c.attendance, attendance)) output.attendance = c.attendance;
    const vendors = c.vendorCountEvidence;
    if (namesEvent(organizer, vendors) && /vendors|food trucks|stalls/i.test(vendors) && !uncertain.test(vendors) && numericEvidence(c.vendorCount, vendors)) output.vendorCount = c.vendorCount;
  }
  const url = typeof c.earningsSourceUrl === 'string' ? publicHttps(c.earningsSourceUrl) : null;
  const report = url ? sources.find(s => publicHttps(s.url) === url) : undefined;
  if (!report || !dateProven(report) || !namesEvent(report, c.salesEvidence) || uncertain.test(c.salesEvidence) || !/sales|revenue|gross takings/i.test(c.salesEvidence) || !/vendor|food truck|operator|our truck|our stall/i.test(c.salesEvidence) || !numericEvidence(c.reportedVendorSalesUsd, c.salesEvidence, true)) return output;
  const organizerReport = c.earningsSourceType === 'organizer' && url === publicHttps(c.sourceUrl);
  const attributable = c.earningsSourceType === 'vendor_report' && typeof c.reportedBy === 'string' && c.reportedBy.length >= 3
    && quoted(report, c.earningsAttributionEvidence) && normalize(c.earningsAttributionEvidence).includes(normalize(c.reportedBy))
    && /owner|vendor|operator|reported|said|our|we|my/i.test(c.earningsAttributionEvidence)
    && normalize(c.salesEvidence).includes(normalize(c.reportedBy));
  if (organizerReport || attributable) { output.reportedVendorSalesUsd = c.reportedVendorSalesUsd; output.earningsSourceUrl = url; }
  return output;
}