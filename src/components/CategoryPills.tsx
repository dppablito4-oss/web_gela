import type { Category, CategoryId } from '../types/product';
import { StoreIcon } from './StoreIcon';

interface CategoryPillsProps {
  categories: Category[];
  selected: CategoryId | 'all';
  onlyNew: boolean;
  onlyFavorites: boolean;
  onlyInStock: boolean;
  favoriteCount: number;
  onSelect: (category: CategoryId | 'all') => void;
  onToggleNew: () => void;
  onToggleFavorites: () => void;
  onToggleInStock: () => void;
  onClearPills: () => void;
}

export function CategoryPills({
  categories,
  selected,
  onlyNew,
  onlyFavorites,
  onlyInStock,
  favoriteCount,
  onSelect,
  onToggleNew,
  onToggleFavorites,
  onToggleInStock,
  onClearPills,
}: CategoryPillsProps) {
  const isAllActive = selected === 'all' && !onlyNew && !onlyFavorites && !onlyInStock;

  return (
    <div className="chips-scroll-wrap">
      <ul className="category-pills" aria-label="Chips de categorías y filtros rápidos">
        <li>
          <button
            type="button"
            className="category-pill"
            aria-pressed={isAllActive}
            onClick={onClearPills}
          >
            {isAllActive && (
              <span className="chip-check-icon" aria-hidden="true">
                <StoreIcon name="check" size={14} />
              </span>
            )}
            <span>Todas</span>
          </button>
        </li>

        {categories.map((category) => {
          const active = selected === category.id;
          return (
            <li key={category.id}>
              <button
                type="button"
                className="category-pill"
                aria-pressed={active}
                onClick={() => onSelect(active ? 'all' : category.id)}
              >
                {active ? (
                  <span className="chip-check-icon" aria-hidden="true">
                    <StoreIcon name="check" size={14} />
                  </span>
                ) : (
                  <span className="category-pill-icon" aria-hidden="true">
                    <StoreIcon name={category.id} size={15} />
                  </span>
                )}
                <span>{category.shortLabel}</span>
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            className="category-pill"
            aria-pressed={onlyNew}
            onClick={onToggleNew}
          >
            {onlyNew ? (
              <span className="chip-check-icon" aria-hidden="true">
                <StoreIcon name="check" size={14} />
              </span>
            ) : (
              <span className="category-pill-icon" aria-hidden="true">
                <StoreIcon name="sparkles" size={15} />
              </span>
            )}
            <span>Nuevos</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            className="category-pill"
            aria-pressed={onlyFavorites}
            onClick={onToggleFavorites}
          >
            {onlyFavorites ? (
              <span className="chip-check-icon" aria-hidden="true">
                <StoreIcon name="check" size={14} />
              </span>
            ) : (
              <span className="category-pill-icon" aria-hidden="true">
                <StoreIcon name="heart" size={15} filled={favoriteCount > 0} />
              </span>
            )}
            <span>Guardados{favoriteCount > 0 ? ` (${favoriteCount})` : ''}</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            className="category-pill"
            aria-pressed={onlyInStock}
            onClick={onToggleInStock}
          >
            {onlyInStock && (
              <span className="chip-check-icon" aria-hidden="true">
                <StoreIcon name="check" size={14} />
              </span>
            )}
            <span>En stock</span>
          </button>
        </li>
      </ul>
    </div>
  );
}
