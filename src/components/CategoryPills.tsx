import type { Category, CategoryId } from '../types/product';
import { StoreIcon } from './StoreIcon';

interface CategoryPillsProps {
  categories: Category[];
  selected: CategoryId | 'all';
  onSelect: (category: CategoryId | 'all') => void;
}

export function CategoryPills({ categories, selected, onSelect }: CategoryPillsProps) {
  return (
    <ul className="category-pills" aria-label="Categorías del catálogo">
      <li>
        <button
          type="button"
          className="category-pill"
          aria-pressed={selected === 'all'}
          onClick={() => onSelect('all')}
        >
          <span>Todas</span>
        </button>
      </li>
      {categories.map((category) => (
        <li key={category.id}>
          <button
            type="button"
            className="category-pill"
            aria-pressed={selected === category.id}
            onClick={() => onSelect(category.id)}
          >
            <span className="category-pill-icon">
              <StoreIcon name={category.id} size={16} />
            </span>
            <span>{category.shortLabel}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
