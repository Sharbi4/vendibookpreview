export const CLOSURE_REASONS = ['Not using Vendibook', 'Could not find what I needed', 'Costs or fees', 'Technical problems', 'Privacy concerns', 'Other'] as const;
export function validateClosureInput(body: unknown) {
  if (!body || typeof body !== 'object') throw new Error('Enter your account details.');
  const b = body as Record<string, unknown>;
  if (!['options', 'start', 'confirm'].includes(String(b.action))) throw new Error('Invalid action.');
  if (b.action === 'options') return { action: 'options' as const };
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter your account email.');
  if (b.action === 'confirm') {
    if (typeof b.code !== 'string' || !/^\d{6,8}$/.test(b.code)) throw new Error('Enter the verification code from your email or text.');
    return { action: 'confirm' as const, email, code: b.code };
  }
  if (!CLOSURE_REASONS.includes(b.reason as typeof CLOSURE_REASONS[number])) throw new Error('Choose a reason.');
  if (b.channel !== 'email' && b.channel !== 'sms') throw new Error('Choose email or text verification.');
  const comments = typeof b.comments === 'string' ? b.comments.trim() : '';
  if (comments.length > 2000) throw new Error('Keep comments within 2,000 characters.');
  return { action: 'start' as const, email, reason: String(b.reason), comments, channel: b.channel as 'email' | 'sms' };
}
export function sameAccountEmail(input: string, accountEmail?: string | null) {
  return !!accountEmail && input.trim().toLowerCase() === accountEmail.trim().toLowerCase();
}
export function closureProofUsable(request: { verified_at: string | null; expires_at: string; consumed_at: string | null }, now = Date.now()) {
  return !!request.verified_at && !request.consumed_at && Date.parse(request.expires_at) > now;
}