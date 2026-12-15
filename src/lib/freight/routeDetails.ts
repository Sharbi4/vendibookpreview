// Mirrors the database rule on freight_requests: every request needs a full
// street address, city, two-letter state, ZIP and property type for both ends,
// plus a transport preference. Keep in step with that rule.
export type PropertyType = '' | 'business' | 'residential';
export type TransportType = '' | 'covered' | 'open' | 'no_preference';

export interface RouteAddress {
  street: string;
  city: string;
  state: string;
  zip: string;
  propertyType: PropertyType;
}

export const EMPTY_ROUTE_ADDRESS: RouteAddress = { street: '', city: '', state: '', zip: '', propertyType: '' };

export const normalizeState = (value: string) => value.trim().toUpperCase();

/** Returns the first problem with one end of the route, or null when complete. */
export function routeAddressError(a: RouteAddress, end: 'pickup' | 'delivery'): string | null {
  if (!a.street.trim()) return `Enter the ${end} street address.`;
  if (!a.city.trim()) return `Enter the ${end} city.`;
  if (!/^[A-Z]{2}$/.test(normalizeState(a.state))) return `Enter the two-letter ${end} state, like FL.`;
  if (!/^\d{5}(-\d{4})?$/.test(a.zip.trim())) return `Enter a valid ${end} ZIP code.`;
  if (a.propertyType !== 'business' && a.propertyType !== 'residential') {
    return `Choose whether the ${end} address is a business or a residence.`;
  }
  return null;
}

export const isTransportType = (value: string): value is Exclude<TransportType, ''> =>
  value === 'covered' || value === 'open' || value === 'no_preference';

export const formatRouteAddress = (a: RouteAddress) =>
  `${a.street.trim()}, ${a.city.trim()}, ${normalizeState(a.state)} ${a.zip.trim()}`;

export const PROPERTY_TYPE_LABEL: Record<Exclude<PropertyType, ''>, string> = {
  business: 'Business',
  residential: 'Residence',
};

export const TRANSPORT_TYPE_LABEL: Record<Exclude<TransportType, ''>, string> = {
  covered: 'Covered',
  open: 'Open',
  no_preference: 'No preference',
};
