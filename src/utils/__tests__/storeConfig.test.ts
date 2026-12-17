import { describe, expect, it } from 'vitest';
import { STORE_CONFIG } from '../../config/store';
import { DEMO_PRODUCTS } from '../../data/demoCatalog';

describe('storeConfig & demoCatalog', () => {
  it('expone horario de atención y enlace de Google Maps válidos', () => {
    expect(STORE_CONFIG.mapsUrl).toMatch(/^https:\/\/www\.google\.com\/maps\//);
    expect(STORE_CONFIG.hours).toHaveLength(3);
    expect(STORE_CONFIG.hoursSummary).toContain('7:00 a. m.');
    expect(STORE_CONFIG.hoursSummary).toContain('9:00 a. m.');
  });

  it('no incluye reseñas falsas ni calificaciones inventadas en DEMO_PRODUCTS', () => {
    expect(DEMO_PRODUCTS.length).toBeGreaterThan(0);
    for (const product of DEMO_PRODUCTS) {
      expect(product.reviews ?? []).toHaveLength(0);
      expect(product.reviewCount ?? 0).toBe(0);
      expect(product.rating).toBeUndefined();
    }
  });
});
