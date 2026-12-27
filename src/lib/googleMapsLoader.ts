import type { Libraries } from '@react-google-maps/api';

// Keep Google Maps loader options identical across the app.
// If these options ever differ between components, @react-google-maps/api will throw:
// "Loader must not be called again with different options".
// Every map calls useJsApiLoader(googleMapsLoaderOptions(apiKey)).

export const GOOGLE_MAPS_LOADER_ID = 'google-map-script' as const;

// No extra browser libraries: the browser key only renders maps. Address search
// and geocoding go through the backend (`geocode-location`), never the browser.
export const GOOGLE_MAPS_LIBRARIES: Libraries = [];

export const googleMapsLoaderOptions = (apiKey: string) => ({
  googleMapsApiKey: apiKey,
  id: GOOGLE_MAPS_LOADER_ID,
  libraries: GOOGLE_MAPS_LIBRARIES,
});
