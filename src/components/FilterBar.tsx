import type { PriceRangeId, SortOption } from '../types/product';

interface FilterBarProps {
  priceRange: PriceRangeId;
  sortBy: SortOption;
  resultsCount: number;
  searchQuery: string;
  activeCategoryLabel?: string;
  hasFilters: boolean;
  onPriceRangeChange: (value: PriceRangeId) => void;
  onSortByChange: (value: SortOption) => void;
  onReset: () => void;
}

export function FilterBar({
  priceRange,
  sortBy,
  resultsCount,
  searchQuery,
  activeCategoryLabel,
  hasFilters,
  onPriceRangeChange,
  onSortByChange,
  onReset,
}: FilterBarProps) {
  const countLabel = resultsCount === 1 ? '1 artículo' : `${resultsCount} artículos`;
  const trimmedSearch = searchQuery.trim();

  return (
    <div className="catalog-toolbar">
      <p className="results-count" role="status">
        <strong>{countLabel}</strong>
        {activeCategoryLabel ? ` en ${activeCategoryLabel}` : ''}
        {trimmedSearch ? ` para “${trimmedSearch}”` : ''}
      </p>

      <div className="catalog-controls">
        <div className="catalog-field">
          <label htmlFor="catalog-price">Precio</label>
          <select
            id="catalog-price"
            value={priceRange}
            onChange={(event) => onPriceRangeChange(event.currentTarget.value as PriceRangeId)}
          >
            <option value="all">Cualquier precio</option>
            <option value="under-10">Menos de S/ 10</option>
            <option value="10-to-25">De S/ 10 a S/ 25</option>
            <option value="over-25">Más de S/ 25</option>
          </select>
        </div>

        <div className="catalog-field">
          <label htmlFor="catalog-sort">Ordenar</label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(event) => onSortByChange(event.currentTarget.value as SortOption)}
          >
            <option value="featured">Destacados</option>
            <option value="price-asc">Menor precio</option>
            <option value="price-desc">Mayor precio</option>
            <option value="name-asc">Nombre (A–Z)</option>
          </select>
        </div>

        {hasFilters && (
          <button className="button button-quiet" type="button" onClick={onReset}>
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
