import { CATEGORIES } from '../data/categories';
import type { CategoryId, PriceRangeId } from '../types/product';

interface FilterBarProps {
  category: CategoryId | 'all';
  priceRange: PriceRangeId;
  hasFilters: boolean;
  onCategoryChange: (value: CategoryId | 'all') => void;
  onPriceRangeChange: (value: PriceRangeId) => void;
  onReset: () => void;
}

export function FilterBar({
  category, priceRange, hasFilters, onCategoryChange, onPriceRangeChange, onReset,
}: FilterBarProps) {
  return (
    <aside className="catalog-filters" aria-labelledby="filter-heading">
      <h3 id="filter-heading">Filtros</h3>
      <div className="catalog-field">
        <label htmlFor="catalog-category">Categoría</label>
        <select id="catalog-category" value={category} onChange={(event) => onCategoryChange(event.currentTarget.value as CategoryId | 'all')}>
          <option value="all">Todas</option>
          {CATEGORIES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <div className="catalog-field">
        <label htmlFor="catalog-price">Precio</label>
        <select id="catalog-price" value={priceRange} onChange={(event) => onPriceRangeChange(event.currentTarget.value as PriceRangeId)}>
          <option value="all">Cualquier precio</option>
          <option value="under-10">Menos de S/ 10</option>
          <option value="10-to-25">De S/ 10 a S/ 25</option>
          <option value="over-25">Más de S/ 25</option>
        </select>
      </div>
      {hasFilters && (
        <button className="button button-quiet" type="button" onClick={onReset}>Limpiar filtros</button>
      )}
    </aside>
  );
}
