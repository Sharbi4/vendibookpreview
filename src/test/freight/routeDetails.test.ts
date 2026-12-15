import { describe, expect, it } from 'vitest';
import { formatRouteAddress, isTransportType, routeAddressError } from '@/lib/freight/routeDetails';

const full = { street: '100 Main St', city: 'Hialeah', state: 'fl', zip: '33010', propertyType: 'business' as const };

describe('freight request route details', () => {
  it('accepts a full address with ZIP and property type', () => {
    expect(routeAddressError(full, 'pickup')).toBeNull();
    expect(formatRouteAddress(full)).toBe('100 Main St, Hialeah, FL 33010');
  });
  it('rejects a city-only location, which the database would refuse to save', () => {
    expect(routeAddressError({ ...full, street: '' }, 'pickup')).toMatch(/street address/);
    expect(routeAddressError({ ...full, zip: '' }, 'delivery')).toMatch(/ZIP/);
    expect(routeAddressError({ ...full, zip: '6010' }, 'delivery')).toMatch(/ZIP/);
    expect(routeAddressError({ ...full, state: 'Florida' }, 'pickup')).toMatch(/state/);
  });
  it('requires business or residence for each end', () => {
    expect(routeAddressError({ ...full, propertyType: '' }, 'delivery')).toMatch(/business or a residence/);
  });
  it('requires covered, open or no preference', () => {
    expect(isTransportType('covered')).toBe(true);
    expect(isTransportType('no_preference')).toBe(true);
    expect(isTransportType('')).toBe(false);
    expect(isTransportType('enclosed')).toBe(false);
  });
});
