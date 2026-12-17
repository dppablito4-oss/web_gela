import { CATEGORY_MAP } from '../data/categories';
import type { FilterState, PriceRangeId, Product } from '../types/product';

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function matchesPriceRange(price: number, range: PriceRangeId): boolean {
  switch (range) {
    case 'under-10':
      return price < 10;
    case '10-to-25':
      return price >= 10 && price <= 25;
    case 'over-25':
      return price > 25;
    case 'all':
    default:
      return true;
  }
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState,
  favoriteIds: string[] = [],
): Product[] {
  const normalizedQuery = normalizeText(filters.search);

  const filtered = products.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }

    if (filters.onlyInStock && !product.inStock) {
      return false;
    }

    if (filters.onlyNew && !product.isNew) {
      return false;
    }

    if (filters.onlyFavorites && !favoriteIds.includes(product.id)) {
      return false;
    }

    if (!matchesPriceRange(product.price, filters.priceRange)) {
      return false;
    }

    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.selectedSizes.length > 0) {
      const productSizes = product.sizeFacets ?? [];
      const matchesSize = filters.selectedSizes.some((size) => productSizes.includes(size));
      if (!matchesSize) {
        return false;
      }
    }

    if (filters.selectedColors.length > 0) {
      const productColors = product.colorVariants ?? [];
      const matchesColor = filters.selectedColors.some((colorId) =>
        productColors.some((variant) => variant.id === colorId),
      );
      if (!matchesColor) {
        return false;
      }
    }

    if (normalizedQuery.length > 0) {
      const categoryLabel = CATEGORY_MAP[product.category]?.label ?? '';
      const haystack = normalizeText(
        [
          product.name,
          product.brand,
          product.shortDescription,
          product.description,
          categoryLabel,
          ...product.tags,
        ].join(' '),
      );

      const terms = normalizedQuery.split(/\s+/).filter(Boolean);
      const matchesAllTerms = terms.every((term) => haystack.includes(term));
      if (!matchesAllTerms) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'name-asc':
        return a.name.localeCompare(b.name, 'es');
      case 'featured':
      default: {
        const featuredDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featuredDiff !== 0) return featuredDiff;
        const stockDiff = Number(b.inStock) - Number(a.inStock);
        if (stockDiff !== 0) return stockDiff;
        return a.name.localeCompare(b.name, 'es');
      }
    }
  });
}
