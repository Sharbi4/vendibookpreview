import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { googleGatewayConfigured, googleGatewayFetch, googleGeocode } from "../_shared/googleGateway.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GeocodeRequest {
  query?: string;
  limit?: number;
  /** Typeahead: return suggestions without paying for each place's details. */
  suggest?: boolean;
  /** Resolve one picked suggestion (with its label parts) to coordinates. */
  placeId?: string;
  text?: string;
  context?: string;
  description?: string;
}

interface GeocodeResult {
  id: string;
  placeName: string;
  center: [number, number]; // [lng, lat]
  text: string;
  context?: string;
  city?: string;
  state?: string;
  address?: { street: string | null; city: string | null; state: string | null; zipCode: string | null; country: string | null };
  /** True when the place has no coordinates yet: resolve it by placeId once picked. */
  needsDetails?: boolean;
}

const MAX_QUERY_LENGTH = 200;
const MAX_LIMIT = 5;

const parseLatLngQuery = (query: string): { lat: number; lng: number } | null => {
  const match = query.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const a = Number(match[1]);
  const b = Number(match[2]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  if (Math.abs(a) <= 90 && Math.abs(b) <= 180) return { lat: a, lng: b };
  if (Math.abs(a) <= 180 && Math.abs(b) <= 90) return { lat: b, lng: a };
  return null;
};

const buildJsonResponse = (payload: unknown, status = 200) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const lookupZipWithZippopotam = async (zip: string): Promise<GeocodeResult[]> => {
  const response = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`ZIP lookup failed with status ${response.status}`);
  const payload = await response.json();
  const place = payload?.places?.[0];
  if (!place) return [];
  const lat = Number(place.latitude);
  const lng = Number(place.longitude);
  const city = place["place name"] || "";
  const state = place["state abbreviation"] || place.state || "";
  return [{ id: `zip:${zip}`, placeName: `${city}, ${state} ${zip}`.trim(), center: [lng, lat], text: city || zip, context: state, city, state }];
};

type NewComponent = { longText?: string; shortText?: string; types?: string[] };

// Mapbox is already the fallback for server-side delivery geocoding. Use the
// same configured integration when Google suggestions cannot be resolved.
const lookupMapbox = async (query: string, limit: number): Promise<GeocodeResult[]> => {
  const token = Deno.env.get("MAPBOX_PUBLIC_TOKEN");
  if (!token) return [];
  const params = new URLSearchParams({
    country: "us",
    limit: String(limit),
    autocomplete: "true",
    access_token: token,
  });
  const response = await fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?${params}`);
  if (!response.ok) throw new Error(`Mapbox lookup failed with status ${response.status}`);
  const payload = await response.json();
  return (payload?.features ?? []).map((feature: any): GeocodeResult | null => {
    const center = feature?.center;
    if (!Array.isArray(center) || center.length < 2) return null;
    const lng = Number(center[0]);
    const lat = Number(center[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const context = Array.isArray(feature.context) ? feature.context : [];
    const part = (type: string) => context.find((c: any) => String(c?.id ?? "").startsWith(`${type}.`));
    const region = part("region");
    const country = part("country");
    const state = region?.short_code
      ? String(region.short_code).replace(/^us-/i, "").toUpperCase()
      : region?.text ?? null;
    const city = part("place")?.text ?? part("locality")?.text ??
      (String(feature.id ?? "").startsWith("place.") ? feature.text : null);
    const street = String(feature.id ?? "").startsWith("address.")
      ? [feature.address, feature.text].filter(Boolean).join(" ")
      : null;
    return {
      id: `mapbox:${feature.id}`,
      placeName: feature.place_name || feature.text,
      center: [lng, lat],
      text: feature.text || feature.place_name,
      context: region?.text || undefined,
      city: city || undefined,
      state: state || undefined,
      address: {
        street,
        city,
        state,
        zipCode: part("postcode")?.text ?? null,
        country: country?.short_code ? String(country.short_code).toUpperCase() : null,
      },
    };
  }).filter((result: GeocodeResult | null): result is GeocodeResult => !!result?.placeName);
};

const tryMapbox = async (query: string, limit: number): Promise<GeocodeResult[]> => {
  try {
    return await lookupMapbox(query, limit);
  } catch (error) {
    console.error("Mapbox location fallback failed:", error);
    return [];
  }
};

// Google lookups are billed per call, so results are remembered for 30 days
// (place IDs and coordinates may be stored that long) in the service-only
// geo_lookup_cache table. A cache failure never blocks a lookup.
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const cacheConfig = () => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? { endpoint: `${url}/rest/v1/geo_lookup_cache`, key } : null;
};

const cacheRead = async (keys: string[]): Promise<Map<string, any>> => {
  const found = new Map<string, any>();
  const cfg = cacheConfig();
  if (!cfg || !keys.length) return found;
  try {
    const list = keys.map((k) => `"${k.replace(/["\\]/g, "")}"`).join(",");
    const since = new Date(Date.now() - CACHE_TTL_MS).toISOString();
    const params = new URLSearchParams({ select: "cache_key,payload", cache_key: `in.(${list})`, fetched_at: `gte.${since}` });
    const res = await fetch(`${cfg.endpoint}?${params}`, { headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}` } });
    if (!res.ok) throw new Error(`[${res.status}] ${(await res.text()).slice(0, 200)}`);
    for (const row of await res.json()) found.set(row.cache_key, row.payload);
  } catch (error) {
    console.warn("Location cache read failed:", String(error));
  }
  return found;
};

const cacheWrite = async (entries: Array<{ cache_key: string; payload: unknown }>): Promise<void> => {
  const cfg = cacheConfig();
  if (!cfg || !entries.length) return;
  try {
    const fetched_at = new Date().toISOString();
    const res = await fetch(`${cfg.endpoint}?on_conflict=cache_key`, {
      method: "POST",
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify(entries.map((e) => ({ ...e, fetched_at }))),
    });
    if (!res.ok) throw new Error(`[${res.status}] ${(await res.text()).slice(0, 200)}`);
  } catch (error) {
    console.warn("Location cache write failed:", String(error));
  }
};

const placeDetails = async (placeId: string, sessionToken: string) => {
  return await googleGatewayFetch(
    `/places/v1/places/${encodeURIComponent(placeId)}?sessionToken=${encodeURIComponent(sessionToken)}`,
    { fieldMask: "id,formattedAddress,location,addressComponents" },
  );
};

const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,300}$/;
const placeKey = (id: string) => `place:${id}`;
const cleanLabel = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, MAX_QUERY_LENGTH) : "");

const buildPlaceResult = (
  placeId: string,
  d: any,
  label: { description: string; text?: string; context?: string },
): GeocodeResult | null => {
  const lat = Number(d?.location?.latitude);
  const lng = Number(d?.location?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const comps: NewComponent[] = d.addressComponents ?? [];
  const component = (type: string, short = false) => {
    const c = comps.find((c) => c.types?.includes(type));
    return (short ? c?.shortText : c?.longText) || null;
  };
  const description = label.description || d.formattedAddress || "";
  return {
    id: placeId,
    placeName: d.formattedAddress || description,
    center: [lng, lat],
    text: label.text || description.split(",")[0],
    context: label.context || description.split(",").slice(1).join(",").trim(),
    address: {
      street: [component("street_number"), component("route")].filter(Boolean).join(" ") || null,
      city: component("locality") || component("postal_town") || component("sublocality"),
      state: component("administrative_area_level_1", true),
      zipCode: [component("postal_code"), component("postal_code_suffix")].filter(Boolean).join("-") || null,
      country: component("country", true),
    },
  };
};

const cachePayload = (d: any) => ({
  formattedAddress: d.formattedAddress,
  location: d.location,
  addressComponents: d.addressComponents,
});

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body: GeocodeRequest = await req.json();
    const query = typeof body?.query === "string" ? body.query : "";
    const limit = Math.min(Math.max(Number(body?.limit) || MAX_LIMIT, 1), MAX_LIMIT);

    // A picked suggestion: one lookup for the one place the person chose.
    if (body?.placeId !== undefined) {
      const placeId = typeof body.placeId === "string" ? body.placeId : "";
      if (!PLACE_ID_PATTERN.test(placeId)) return buildJsonResponse({ error: "Invalid placeId" }, 400);
      const label = { description: cleanLabel(body.description), text: cleanLabel(body.text), context: cleanLabel(body.context) };
      let d = (await cacheRead([placeKey(placeId)])).get(placeKey(placeId));
      if (!d && googleGatewayConfigured()) {
        try {
          d = await placeDetails(placeId, crypto.randomUUID());
          if (Number.isFinite(Number(d?.location?.latitude))) {
            await cacheWrite([{ cache_key: placeKey(placeId), payload: cachePayload(d) }]);
          }
        } catch (err) {
          console.error("Place details failed:", String(err));
          d = null;
        }
      }
      const resolved = d ? buildPlaceResult(placeId, d, label) : null;
      if (resolved) return buildJsonResponse({ results: [resolved] });
      const fallback = label.description ? await tryMapbox(label.description, 1) : [];
      if (fallback.length) return buildJsonResponse({ results: fallback });
      return buildJsonResponse({ results: [], error: "GEOCODING_UNAVAILABLE", fallback: true });
    }

    if (query.trim().length < 2) return buildJsonResponse({ results: [] });
    const trimmedQuery = query.trim().slice(0, MAX_QUERY_LENGTH);
    const zipMatch = trimmedQuery.match(/^(\d{5})$/);
    const google = googleGatewayConfigured();

    if (zipMatch) {
      const zip = zipMatch[1];
      const zipKey = `zip:${zip}`;
      const cachedZip = (await cacheRead([zipKey])).get(zipKey);
      if (Array.isArray(cachedZip) && cachedZip.length) return buildJsonResponse({ results: cachedZip });
      if (google) {
        try {
          const geoData = await googleGeocode({ address: `${zip}, USA` });
          if (geoData?.status === "OK" && geoData.results?.length) {
            const r = geoData.results[0];
            const comps = r.address_components || [];
            const cityComp = comps.find((c: any) => c.types.includes("locality") || c.types.includes("sublocality") || c.types.includes("postal_town"));
            const stateComp = comps.find((c: any) => c.types.includes("administrative_area_level_1"));
            const loc = r.geometry?.location;
            const zipResults = [{
              id: `zip:${zip}`,
              placeName: r.formatted_address || `${zip}, USA`,
              center: [loc?.lng || 0, loc?.lat || 0],
              text: cityComp?.long_name || zip,
              context: stateComp?.short_name || "",
              city: cityComp?.long_name || "",
              state: stateComp?.short_name || "",
            } satisfies GeocodeResult];
            if (loc) await cacheWrite([{ cache_key: zipKey, payload: zipResults }]);
            return buildJsonResponse({ results: zipResults });
          }
        } catch (err) {
          console.warn("Google ZIP lookup unavailable, using fallback:", String(err));
        }
      }
      try {
        return buildJsonResponse({ results: await lookupZipWithZippopotam(zip) });
      } catch (error) {
        console.error("ZIP fallback lookup failed:", error);
        return buildJsonResponse({ error: "ZIP lookup failed" }, 500);
      }
    }

    if (!google) {
      console.error("Google Maps connector not configured for non-ZIP geocoding");
      const fallback = await tryMapbox(trimmedQuery, limit);
      if (fallback.length) return buildJsonResponse({ results: fallback });
      return buildJsonResponse({ results: [], error: "GEOCODING_UNAVAILABLE", fallback: true });
    }

    const latLng = parseLatLngQuery(trimmedQuery);
    if (latLng) {
      try {
        const reverseData = await googleGeocode({ latlng: `${latLng.lat},${latLng.lng}` });
        if (reverseData.status !== "OK" && reverseData.status !== "ZERO_RESULTS") {
          console.error("Reverse geocode status error:", reverseData.status, reverseData.error_message);
          return buildJsonResponse({ results: [], error: "GEOCODING_UNAVAILABLE", fallback: true });
        }
        const formatted = reverseData.results?.[0]?.formatted_address as string | undefined;
        return buildJsonResponse({
          results: formatted
            ? [{
              id: `latlng:${latLng.lat},${latLng.lng}`,
              placeName: formatted,
              center: [latLng.lng, latLng.lat],
              text: formatted.split(",")[0] || formatted,
              context: formatted.split(",").slice(1).join(",").trim() || undefined,
            }]
            : [],
        });
      } catch (err) {
        console.error("Reverse geocode failed:", String(err));
        return buildJsonResponse({ results: [], error: "GEOCODING_UNAVAILABLE", fallback: true });
      }
    }

    // Places API (New) autocomplete, then details for each suggestion so the
    // response keeps its existing shape (coordinates + address parts).
    const sessionToken = crypto.randomUUID();
    let suggestions: any[] = [];
    try {
      const data = await googleGatewayFetch("/places/v1/places:autocomplete", {
        body: { input: trimmedQuery, includedRegionCodes: ["us"], sessionToken },
        fieldMask: "suggestions.placePrediction.placeId,suggestions.placePrediction.text.text,suggestions.placePrediction.structuredFormat",
      });
      suggestions = (data?.suggestions ?? []).filter((s: any) => s?.placePrediction?.placeId).slice(0, limit);
    } catch (err) {
      console.error("Places autocomplete failed:", String(err));
      const fallback = await tryMapbox(trimmedQuery, limit);
      if (fallback.length) return buildJsonResponse({ results: fallback });
      return buildJsonResponse({ results: [], error: "GEOCODING_UNAVAILABLE", fallback: true });
    }

    const cachedPlaces = await cacheRead(suggestions.map((s: any) => placeKey(s.placePrediction.placeId)));
    const labelOf = (p: any) => {
      const description: string = p.text?.text ?? "";
      return {
        description,
        text: p.structuredFormat?.mainText?.text || description.split(",")[0],
        context: p.structuredFormat?.secondaryText?.text || description.split(",").slice(1).join(",").trim(),
      };
    };

    // Typeahead: places already remembered come back complete; the rest are
    // labels only and are resolved when (and only if) the person picks one.
    if (body?.suggest === true) {
      const suggested = suggestions.map((s: any): GeocodeResult => {
        const p = s.placePrediction;
        const label = labelOf(p);
        const cached = cachedPlaces.get(placeKey(p.placeId));
        const complete = cached ? buildPlaceResult(p.placeId, cached, label) : null;
        return complete ?? {
          id: p.placeId,
          placeName: label.description,
          center: [0, 0],
          text: label.text,
          context: label.context,
          needsDetails: true,
        };
      }).filter((r: GeocodeResult) => !!r.placeName);
      if (!suggested.length) {
        const fallback = await tryMapbox(trimmedQuery, limit);
        if (fallback.length) return buildJsonResponse({ results: fallback });
      }
      return buildJsonResponse({ results: suggested });
    }

    const freshPlaces: Array<{ cache_key: string; payload: unknown }> = [];

    const settled = await Promise.allSettled(suggestions.map(async (s: any): Promise<GeocodeResult | null> => {
      const p = s.placePrediction;
      let d = cachedPlaces.get(placeKey(p.placeId));
      if (!d) {
        d = await placeDetails(p.placeId, sessionToken);
        if (Number.isFinite(Number(d?.location?.latitude))) {
          freshPlaces.push({ cache_key: placeKey(p.placeId), payload: cachePayload(d) });
        }
      }
      return buildPlaceResult(p.placeId, d, labelOf(p));
    }));

    const results = settled
      .map((r) => {
        if (r.status === "rejected") console.error("Place details failed:", String(r.reason));
        return r.status === "fulfilled" ? r.value : null;
      })
      .filter((r): r is GeocodeResult => !!r);
    await cacheWrite(freshPlaces);

    if (!results.length) {
      const fallback = await tryMapbox(trimmedQuery, limit);
      if (fallback.length) return buildJsonResponse({ results: fallback });
    }
    return buildJsonResponse({ results });
  } catch (error: any) {
    console.error("Error in geocode-location function:", error);
    return buildJsonResponse({ error: "Location lookup failed" }, 500);
  }
};

serve(handler);
