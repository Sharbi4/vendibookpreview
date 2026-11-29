import { SearchError } from './validation.ts';
// Classify provider failures in memory. Never return raw bodies, request text or credentials.
export function researchFailure(status: number, raw: string) {
  if (status === 402 || /credit limit reached|not enough credits|insufficient credits/i.test(raw)) return new SearchError(402, 'research_credit_limit', 'Live web research has reached its provider credit limit.', status);
  if (status === 401 || (status === 403 && /invalid.{0,30}(?:api.?key|token)|unauthori[sz]ed|authentication|api.?key.{0,30}(?:invalid|revoked|expired)/i.test(raw))) return new SearchError(502, 'research_auth_denied', 'The live web research connection needs authorization.', status);
  if (status === 429) return new SearchError(429, 'research_provider_limit', 'The live research provider is temporarily rate limited.', status);
  return new SearchError(502, 'research_provider_error', 'Live web research is unavailable. Please try again later.', status);
}