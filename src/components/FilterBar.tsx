import type { SortOption } from '../types/product';
import { StoreIcon } from './StoreIcon';

interface FilterBarProps {
  sortBy: SortOption;
  resultsCount: number;
  searchQuery: string;
  activeCategoryLabel?: string;
  activeFacetCount: number;
  hasFilters: boolean;
  isMobileFiltersOpen: boolean;
  mobileFiltersId: string;
  onSortByChange: (value: SortOption) => void;
  onOpenMobileFilters: () => void;
  onReset: () => void;
}

export function FilterBar({
  sortBy,
  resultsCount,
  searchQuery,
  activeCategoryLabel,
  activeFacetCount,
  hasFilters,
  isMobileFiltersOpen,
  mobileFiltersId,
  onSortByChange,
  onOpenMobileFilters,
  onReset,
}: FilterBarProps) {
  const countLabel = resultsCount === 1 ? '1 artículo' : `${resultsCount} artículos`;
  const trimmedSearch = searchQuery.trim();

  return (
    <div className="catalog-toolbar">
      <p className="results-count">
        <strong>{countLabel}</strong>
        {activeCategoryLabel ? ` en ${activeCategoryLabel}` : ''}
        {trimmedSearch ? ` para “${trimmedSearch}”` : ''}
      </p>

      <div className="catalog-controls">
        <button
          type="button"
          className="button button-ghost catalog-mobile-filters-btn"
          aria-expanded={isMobileFiltersOpen}
          aria-controls={mobileFiltersId}
          onClick={onOpenMobileFilters}
        >
          <StoreIcon name="sliders" size={16} brand />
          <span>Filtros{activeFacetCount > 0 ? ` (${activeFacetCount})` : ''}</span>
        </button>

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
          <button className="text-link" type="button" onClick={onReset}>
            Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
