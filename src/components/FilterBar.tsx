import type { PriceRangeId, SortOption } from '../types/product';

interface FilterBarProps {
  priceRange: PriceRangeId;
  onlyInStock: boolean;
  sortBy: SortOption;
  totalResults: number;
  totalCatalog: number;
  hasActiveFilters: boolean;
  onPriceRangeChange: (value: PriceRangeId) => void;
  onOnlyInStockChange: (checked: boolean) => void;
  onSortByChange: (value: SortOption) => void;
  onResetFilters: () => void;
}

export function FilterBar({
  priceRange,
  onlyInStock,
  sortBy,
  totalResults,
  totalCatalog,
  hasActiveFilters,
  onPriceRangeChange,
  onOnlyInStockChange,
  onSortByChange,
  onResetFilters,
}: FilterBarProps) {
  return (
    <div className="filter-bar" aria-label="Filtros y orden del catálogo">
      <div className="filter-controls">
        <div className="filter-field">
          <label htmlFor="filter-price" className="filter-label">
            Rango de precio
          </label>
          <select
            id="filter-price"
            className="filter-select"
            value={priceRange}
            onChange={(event) => onPriceRangeChange(event.target.value as PriceRangeId)}
          >
            <option value="all">Todos los precios</option>
            <option value="under-10">Menos de S/ 10</option>
            <option value="10-to-25">De S/ 10 a S/ 25</option>
            <option value="over-25">Más de S/ 25</option>
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-sort" className="filter-label">
            Ordenar por
          </label>
          <select
            id="filter-sort"
            className="filter-select"
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value as SortOption)}
          >
            <option value="featured">Destacados</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="name-asc">Nombre: A–Z</option>
          </select>
        </div>

        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(event) => onOnlyInStockChange(event.target.checked)}
          />
          <span>Solo disponibles</span>
        </label>
      </div>

      <div className="filter-meta">
        <span role="status" aria-live="polite">
          Mostrando <strong>{totalResults}</strong> de {totalCatalog} productos
        </span>
        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost" onClick={onResetFilters}>
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
