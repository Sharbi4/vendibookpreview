import { describe, expect, it } from 'vitest';
import { CITY_CATEGORY_CONFIGS } from '@/data/cityCategoryConfigs';

describe('Texas buyer content preserves inventory scope', () => {
  it('keeps the Texas truck page statewide, trucks only and sales only', () => {
    const page = CITY_CATEGORY_CONFIGS.find(c => c.path === '/food-trucks-for-sale/texas');
    expect(page?.state).toEqual({ name: 'Texas', code: 'TX' });
    expect(page?.category).toBe('food_truck');
    expect(page?.mode).toBe('sale');
    expect(page?.city).toBeUndefined();
    expect(page?.categories).toBeUndefined();
    expect(page?.conditions).toBeUndefined();
  });

  it('keeps Texas trailer purchases in their separate collection', () => {
    const page = CITY_CATEGORY_CONFIGS.find(c => c.path === '/food-trailers-for-sale/texas');
    expect(page?.category).toBe('food_trailer');
    expect(page?.mode).toBe('sale');
    expect(page?.state?.code).toBe('TX');
  });
});