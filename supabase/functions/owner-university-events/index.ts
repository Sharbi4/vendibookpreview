import { createClient } from 'npm:@supabase/supabase-js@2.119.2';
import { corsHeaders } from 'npm:@supabase/supabase-js@2.119.2/cors';
import { googleGeocode } from '../_shared/googleGateway.ts';
import { createHandler } from './handler.ts';
import { research, extract } from './research.ts';
import { SearchError, type Point, type SearchInput } from './validation.ts';

const service = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', { auth: { persistSession: false } });
async function geocode(params: Record<string, string>) {
  try {
    const data = await googleGeocode(params);
    if (data.status === 'ZERO_RESULTS') return null;
    if (data.status !== 'OK' || !Array.isArray(data.results)) throw new SearchError(502, 'geocoding_provider_error', 'Location verification is unavailable.');
    return data.results[0] ?? null;
  } catch (e) {
    if (e instanceof SearchError) throw e;
    throw new SearchError(502, 'geocoding_provider_error', 'Location verification is unavailable.');
  }
}
async function resolveOrigin(input: SearchInput) {
  const result = await geocode(input.point ? { latlng: `${input.point.latitude},${input.point.longitude}` } : { address: input.location ?? '' });
  if (!result || result.partial_match) throw new SearchError(422, 'location_not_found', 'Location was not resolved confidently. Enter a city and state or ZIP.');
  const components: { long_name: string; short_name: string; types: string[] }[] = result.address_components ?? [];
  const town = components.find(c => c.types.includes('locality')) ?? components.find(c => c.types.includes('postal_town')) ?? components.find(c => c.types.includes('administrative_area_level_2'));
  const state = components.find(c => c.types.includes('administrative_area_level_1'));
  const country = components.find(c => c.types.includes('country'));
  const p = result.geometry?.location;
  if (!town || !country || !p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) throw new SearchError(422, 'location_not_found', 'Enter a city and state or ZIP.');
  // Exact origin remains in memory. Research and AI receive only resolved city/state/country.
  return { point: input.point ?? { latitude: p.lat, longitude: p.lng }, city: [town.long_name, state?.short_name, country.short_name].filter(Boolean).join(', ') };
}
async function venuePoint(venue: string): Promise<Point | null> {
  const result = await geocode({ address: venue });
  const p = result?.geometry?.location;
  if (!result || result.partial_match || !p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || result.geometry?.location_type === 'APPROXIMATE' || !result.types?.some((t: string) => ['street_address', 'premise', 'subpremise', 'establishment', 'point_of_interest', 'park', 'stadium'].includes(t))) return null;
  const components: { long_name: string; short_name: string; types: string[] }[] = result.address_components ?? [];
  return { latitude: p.lat, longitude: p.lng, city: components.find(c => c.types.includes('locality'))?.long_name, state: components.find(c => c.types.includes('administrative_area_level_1'))?.short_name };
}
Deno.serve(createHandler({
  authenticate: async req => {
    const header = req.headers.get('Authorization');
    if (!header?.startsWith('Bearer ')) return null;
    const { data, error } = await service.auth.getUser(header.slice(7));
    if (error || !data.user || data.user.is_anonymous) return null;
    const { data: profile, error: profileError } = await service.from('profiles').select('account_suspended').eq('id', data.user.id).maybeSingle();
    if (profileError || !profile || profile.account_suspended) return null;
    return data.user.id;
  },
  claimBudget: async userId => {
    const { data, error } = await service.rpc('claim_owner_events_budget', { p_user_id: userId });
    if (error || !data) throw new SearchError(503, 'budget_unavailable', 'Search spending protection is unavailable. Please try again later.');
    if (!data.allowed) throw new SearchError(429, data.reason === 'daily' ? 'daily_limit' : data.reason === 'minute' ? 'minute_limit' : 'search_limit', data.reason === 'daily' ? 'Come back tomorrow for new opportunities.' : data.reason === 'minute' ? 'Wait a minute before refreshing.' : 'Event discovery is busy. Try again tomorrow.');
    return { remaining: Math.max(0, Number(data.remaining) || 0) };
  },
  resolveOrigin, research, extract, venuePoint,
}, corsHeaders));