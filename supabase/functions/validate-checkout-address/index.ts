import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.2';
import { corsHeaders, jsonError, jsonResponse } from '../_shared/jsonError.ts';
import { checkRateLimit } from '../_shared/rateLimit.ts';
import { checkoutAddressResult } from '../_shared/checkoutAddress.ts';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return jsonError(405, 'method_not_allowed', 'Use POST.');
  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return jsonError(401, 'unauthorized', 'Sign in to check your address.');
  const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false } });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) return jsonError(401, 'unauthorized', 'Sign in to check your address.');
  if (!await checkRateLimit('checkout_address', user.id, 60, 60)) return jsonError(429, 'rate_limited', 'Too many address checks. Please try again later.');
  try {
    const body = await req.json();
    const value = body?.address;
    if (!value || !Array.isArray(value.addressLines) || value.addressLines.length < 1 || value.addressLines.length > 3 ||
      value.addressLines.some((s: unknown) => typeof s !== 'string' || s.length > 300) || !value.addressLines.some((s: string) => s.trim())) {
      return jsonError(400, 'invalid_address', 'Enter a street address.');
    }
    const address: Record<string, unknown> = { addressLines: value.addressLines.map((s: string) => s.trim()).filter(Boolean) };
    for (const field of ['locality', 'administrativeArea', 'postalCode', 'regionCode']) {
      if (value[field] !== undefined && (typeof value[field] !== 'string' || value[field].length > 100)) return jsonError(400, 'invalid_address', 'Check the address fields.');
      if (value[field]?.trim()) address[field] = value[field].trim();
    }
    if (address.regionCode && !/^[A-Z]{2}$/.test(String(address.regionCode))) return jsonError(400, 'invalid_country', 'Choose a country.');
    // Prefer the Lovable-managed connection (GOOGLE_MAPS_API_KEY_1) via the gateway,
    // then a direct server key. Never log the address or credentials.
    const lovable = Deno.env.get('LOVABLE_API_KEY');
    const managed = Deno.env.get('GOOGLE_MAPS_API_KEY_1');
    const key = Deno.env.get('GOOGLE_ADDRESS_VALIDATION_API_KEY') || Deno.env.get('GOOGLE_API_KEY');
    const payload = JSON.stringify({ address });
    let response: Response | null = null;
    if (lovable && managed) {
      response = await fetch('https://connector-gateway.lovable.dev/google_maps/addressvalidation/v1:validateAddress', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${lovable}`, 'X-Connection-Api-Key': managed },
        body: payload, signal: AbortSignal.timeout(10000),
      }).catch(() => null);
      if (response && !response.ok) { console.warn('Address validation (managed) status', response.status); response = null; }
    }
    if (!response && key) {
      response = await fetch('https://addressvalidation.googleapis.com/v1:validateAddress', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
        body: payload, signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) { console.warn('Address validation provider status', response.status); response = null; }
    }
    if (!response) return jsonError(503, 'validation_unavailable', 'Address checking is temporarily unavailable.');
    return jsonResponse(200, checkoutAddressResult(await response.json()));
  } catch {
    return jsonError(503, 'validation_unavailable', 'Address checking is temporarily unavailable.');
  }
});
