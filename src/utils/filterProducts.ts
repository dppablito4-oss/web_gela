import { CATEGORY_MAP } from '../data/categories';
import type { FilterState, Product } from '../types/product';

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function getSpanishTermCandidates(term: string): string[] {
  const candidates = [term];
  if (term.length >= 4 && term.endsWith('z')) {
    candidates.push(`${term.slice(0, -1)}ces`);
  }
  if (term.length >= 4 && term.endsWith('ces')) {
    candidates.push(`${term.slice(0, -3)}z`, term.slice(0, -2));
  } else if (term.length >= 4 && term.endsWith('es')) {
    candidates.push(term.slice(0, -2));
  } else if (term.length >= 4 && term.endsWith('s')) {
    candidates.push(term.slice(0, -1));
  }
  return candidates;
}

export function buildProductSearchHaystack(product: Product): string {
  const categoryLabel = CATEGORY_MAP[product.category]?.label ?? '';
  const specs = Array.isArray(product.specs)
    ? product.specs.flatMap((spec) => [spec.label, spec.value])
    : [];
  const sizeOptions = Array.isArray(product.sizeOptions)
    ? product.sizeOptions.flatMap((opt) => [opt.label, opt.detail ?? ''])
    : [];
  const optionVariants = Array.isArray(product.optionVariants)
    ? product.optionVariants.map((opt) => opt.label)
    : [];
  const sizeFacets = Array.isArray(product.sizeFacets) ? product.sizeFacets : [];
  const colorNames = Array.isArray(product.colorVariants)
    ? product.colorVariants.map((c) => c.name)
    : [];
  const tags = Array.isArray(product.tags) ? product.tags : [];

  return normalizeText(
    [
      product.name,
      product.brand,
      product.unit,
      product.shortDescription,
      product.description,
      categoryLabel,
      ...specs,
      ...sizeOptions,
      ...optionVariants,
      ...sizeFacets,
      ...colorNames,
      ...tags,
    ].join(' '),
  );
}

export function matchesProductSearch(product: Product, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = buildProductSearchHaystack(product);
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);
  return terms.every((term) =>
    getSpanishTermCandidates(term).some((candidate) => haystack.includes(candidate)),
  );
}

export function filterAndSortProducts(
  products: Product[],
  filters: FilterState,
  favoriteIds: string[] = [],
): Product[] {
  const normalizedQuery = normalizeText(filters.search);
  const normalizedSelectedSizes = filters.selectedSizes.map((size) => normalizeText(size));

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

    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (normalizedSelectedSizes.length > 0) {
      const productSizes = (product.sizeFacets ?? []).map((size) => normalizeText(size));
      const matchesSize = normalizedSelectedSizes.some((size) => productSizes.includes(size));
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

    if (normalizedQuery.length > 0 && !matchesProductSearch(product, normalizedQuery)) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-asc':
        return a.price - b.price || a.name.localeCompare(b.name, 'es', { numeric: true });
      case 'price-desc':
        return b.price - a.price || a.name.localeCompare(b.name, 'es', { numeric: true });
      case 'name-asc':
        return a.name.localeCompare(b.name, 'es', { numeric: true });
      case 'featured':
      default: {
        const stockDiff = Number(Boolean(b.inStock)) - Number(Boolean(a.inStock));
        if (stockDiff !== 0) return stockDiff;
        const featuredDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featuredDiff !== 0) return featuredDiff;
        const newDiff = Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
        if (newDiff !== 0) return newDiff;
        return a.name.localeCompare(b.name, 'es', { numeric: true });
      }
    }
  });
}
