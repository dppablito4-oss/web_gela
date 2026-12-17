import { describe, expect, it } from 'vitest';
import { formatPrice } from '../formatPrice';

describe('formatPrice', () => {
  it('formatea importes positivos en soles peruanos con dos decimales', () => {
    expect(formatPrice(0)).toBe('S/ 0.00');
    expect(formatPrice(5)).toBe('S/ 5.00');
    expect(formatPrice(12.5)).toBe('S/ 12.50');
    expect(formatPrice(19.994)).toBe('S/ 19.99');
  });

  it('formatea importes negativos con signo por delante', () => {
    expect(formatPrice(-2.5)).toBe('-S/ 2.50');
  });

  it('devuelve S/ 0.00 para valores no finitos', () => {
    expect(formatPrice(Number.NaN)).toBe('S/ 0.00');
    expect(formatPrice(Number.POSITIVE_INFINITY)).toBe('S/ 0.00');
    expect(formatPrice(Number.NEGATIVE_INFINITY)).toBe('S/ 0.00');
  });
});
