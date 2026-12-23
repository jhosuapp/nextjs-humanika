import { describe, expect, it } from 'vitest';

import { catalogFamilies } from '@/src/features/products/data/catalog-families';
import { productsStaticData } from '@/src/features/products/data/products.registry';
import { snapTarget } from '@/src/shared/components/drag-carousel/snap-target';

describe('catalogFamilies', () => {
  it('has three products per row at least', () => {
    catalogFamilies.forEach(({ categories, entries }) =>
      expect(entries.length, categories.join()).toBeGreaterThanOrEqual(3),
    );
  });

  it('lists every product exactly once', () => {
    const slugs = catalogFamilies.flatMap(({ entries }) => entries.map((entry) => entry.slug));
    expect([...slugs].sort()).toEqual(productsStaticData.map((entry) => entry.slug).sort());
  });
});

describe('snapTarget', () => {
  const stops = [0, 400, 800, 1200, 1600];

  it('goes to the closest card', () => {
    expect(snapTarget(stops, 800, 150, 0)).toBe(0);
    expect(snapTarget(stops, 800, 260, 0)).toBe(400);
  });

  it('goes further with a flick, never past the end', () => {
    expect(snapTarget(stops, 800, 150, 900)).toBe(400);
    expect(snapTarget(stops, 800, 700, 5000)).toBe(800);
    expect(snapTarget(stops, 800, 100, -3000)).toBe(0);
  });
});
