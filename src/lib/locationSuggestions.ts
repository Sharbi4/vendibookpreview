import { supabase } from '@/integrations/supabase/client';

export interface LocationSuggestion {
  id: string;
  placeName: string;
  center: [number, number]; // [lng, lat]
  text: string;
  context?: string;
  city?: string;
  state?: string;
  address?: {
    street: string | null;
    city: string | null;
    state: string | null;
    zipCode: string | null;
    country: string | null;
  };
  /** Label only: coordinates are looked up when the person picks it. */
  needsDetails?: boolean;
}

/**
 * Typeahead suggestions. Each paid place lookup happens only for the
 * suggestion someone picks (`resolveLocationSuggestion`), never per keystroke.
 */
export const suggestLocations = async (
  query: string,
  limit = 5,
): Promise<{ results: LocationSuggestion[]; error?: string }> => {
  const { data, error } = await supabase.functions.invoke('geocode-location', {
    body: { query, limit, suggest: true },
  });
  if (error) return { results: [], error: 'GEOCODING_UNAVAILABLE' };
  return { results: (data?.results as LocationSuggestion[]) || [], error: data?.error };
};

/** Returns the suggestion with coordinates, or null when it could not be found. */
export const resolveLocationSuggestion = async (
  suggestion: LocationSuggestion,
): Promise<LocationSuggestion | null> => {
  if (!suggestion.needsDetails) return suggestion;
  const { data, error } = await supabase.functions.invoke('geocode-location', {
    body: {
      placeId: suggestion.id,
      description: suggestion.placeName,
      text: suggestion.text,
      context: suggestion.context,
    },
  });
  if (error) return null;
  const resolved = (data?.results as LocationSuggestion[] | undefined)?.[0];
  return resolved && Array.isArray(resolved.center) ? resolved : null;
};
