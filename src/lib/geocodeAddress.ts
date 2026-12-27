import { supabase } from '@/integrations/supabase/client';

export interface GeocodedAddress {
  lat: number;
  lng: number;
  city: string | null;
  /** Two-letter state code when the lookup returned one. */
  state: string | null;
  /** Two-letter country code when the lookup returned one. */
  country: string | null;
}

/**
 * Looks an address up through the backend (`geocode-location`). The browser Maps
 * key only draws maps, so the browser must not geocode with it.
 * Returns null when nothing was found; throws when the lookup itself failed.
 */
export const geocodeAddress = async (query: string): Promise<GeocodedAddress | null> => {
  const { data, error } = await supabase.functions.invoke('geocode-location', {
    body: { query, limit: 1 },
  });
  if (error) throw error;
  const payload = data as {
    error?: string;
    results?: Array<{
      center?: [number, number];
      city?: string;
      state?: string;
      address?: { city: string | null; state: string | null; country: string | null };
    }>;
  } | null;
  if (payload?.error) throw new Error(payload.error);
  const first = payload?.results?.[0];
  const lng = Number(first?.center?.[0]);
  const lat = Number(first?.center?.[1]);
  if (!first || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return {
    lat,
    lng,
    city: first.address?.city ?? first.city ?? null,
    state: first.address?.state ?? first.state ?? null,
    country: first.address?.country ?? null,
  };
};
