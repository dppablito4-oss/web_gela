import { describe, expect, it } from 'vitest';
import type { FilterState, Product } from '../../types/product';
import {
  filterAndSortProducts,
  getSpanishTermCandidates,
  matchesProductSearch,
  normalizeText,
} from '../filterProducts';

const BASE_FILTERS: FilterState = {
  search: '',
  category: 'all',
  onlyInStock: false,
  onlyFavorites: false,
  onlyNew: false,
  selectedSizes: [],
  selectedColors: [],
  maxPrice: null,
  sortBy: 'featured',
};

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'lapiz-tecnico',
    name: 'Lápiz técnico HB',
    category: 'escritura',
    brand: 'Faber-Castell',
    price: 2.5,
    unit: 'Unidad',
    shortDescription: 'Trazo parejo para dibujo y apuntes',
    description: 'Lápiz de grafito graduado HB',
    image: 'images/lapiz.webp',
    imageAlt: 'Lápiz HB',
    inStock: true,
    isNew: true,
    featured: true,
    specs: [{ label: 'Dureza', value: 'HB' }],
    tags: ['escolar', 'dibujo'],
    colorVariants: [{ id: 'negro', name: 'Negro', hex: '#111111' }],
    sizeFacets: ['A4', 'HB'],
  },
  {
    id: 'papel-report',
    name: 'Papel bond 75 g',
    category: 'papeleria',
    brand: 'Report',
    price: 18.0,
    unit: 'Paquete x 500 hojas',
    shortDescription: 'Blancura alta para impresión',
    description: 'Papel A4 para copias y trabajos universitarios',
    image: 'images/papel.webp',
    imageAlt: 'Papel bond Report A4',
    inStock: true,
    featured: false,
    specs: [{ label: 'Gramaje', value: '75 g' }],
    tags: ['copias', 'unheval'],
    optionVariants: [{ id: 'a4', label: 'A4' }],
    sizeFacets: ['A4'],
  },
  {
    id: 'cuaderno-agotado',
    name: 'Cuaderno cuadriculado 100 hojas',
    category: 'cuadernos',
    brand: 'Standford',
    price: 9.5,
    unit: 'Unidad',
    shortDescription: 'Tapa gruesa para ciclo completo',
    description: 'Cuaderno espiralado A4',
    image: 'images/cuaderno.webp',
    imageAlt: 'Cuaderno A4',
    inStock: false,
    featured: true,
    specs: [],
    tags: ['espiralado'],
    colorVariants: [{ id: 'azul', name: 'Azul', hex: '#1d4ed8' }],
    sizeFacets: ['A5'],
  },
];

describe('filterProducts', () => {
  it('normaliza mayúsculas y tildes correctamente', () => {
    expect(normalizeText('  Lápices y Plúmones Útiles  ')).toBe('lapices y plumones utiles');
  });

  it('genera equivalencias de plural y singular en español (-z / -ces, -es, -s)', () => {
    expect(getSpanishTermCandidates('lapiz')).toContain('lapices');
    expect(getSpanishTermCandidates('lapices')).toContain('lapiz');
    expect(getSpanishTermCandidates('plumones')).toContain('plumon');
    expect(getSpanishTermCandidates('cuadernos')).toContain('cuaderno');
  });

  it('busca coincidencias sin distinguir tildes ni plurales', () => {
    expect(matchesProductSearch(SAMPLE_PRODUCTS[0], normalizeText('lapices'))).toBe(true);
    expect(matchesProductSearch(SAMPLE_PRODUCTS[1], normalizeText('Report'))).toBe(true);
    expect(matchesProductSearch(SAMPLE_PRODUCTS[2], normalizeText('cuadernos'))).toBe(true);
    expect(matchesProductSearch(SAMPLE_PRODUCTS[0], normalizeText('archivador'))).toBe(false);
  });

  it('combina filtros de stock, categoría, favoritos, color, formato y precio máximo', () => {
    const res = filterAndSortProducts(
      SAMPLE_PRODUCTS,
      {
        ...BASE_FILTERS,
        onlyInStock: true,
        selectedSizes: ['a4'],
        selectedColors: ['negro'],
        maxPrice: 5,
      },
      ['lapiz-tecnico'],
    );
    expect(res.map((p) => p.id)).toEqual(['lapiz-tecnico']);

    const favOnly = filterAndSortProducts(
      SAMPLE_PRODUCTS,
      { ...BASE_FILTERS, onlyFavorites: true },
      ['papel-report'],
    );
    expect(favOnly.map((p) => p.id)).toEqual(['papel-report']);
  });

  it('ordena por destacados (disponibles primero), menor y mayor precio y nombre', () => {
    const featuredIds = filterAndSortProducts(SAMPLE_PRODUCTS, BASE_FILTERS).map((p) => p.id);
    expect(featuredIds).toEqual(['lapiz-tecnico', 'papel-report', 'cuaderno-agotado']);

    const ascIds = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...BASE_FILTERS,
      sortBy: 'price-asc',
    }).map((p) => p.id);
    expect(ascIds).toEqual(['lapiz-tecnico', 'cuaderno-agotado', 'papel-report']);

    const descIds = filterAndSortProducts(SAMPLE_PRODUCTS, {
      ...BASE_FILTERS,
      sortBy: 'price-desc',
    }).map((p) => p.id);
    expect(descIds).toEqual(['papel-report', 'cuaderno-agotado', 'lapiz-tecnico']);
  });
});
