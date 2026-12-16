import type { Category, CategoryId } from '../types/product';
import { StoreIcon } from './StoreIcon';

interface CategoryPillsProps {
  categories: Category[];
  selected: CategoryId | 'all';
  onSelect: (category: CategoryId) => void;
}

export function CategoryPills({ categories, selected, onSelect }: CategoryPillsProps) {
  return (
    <ul className="category-grid">
      {categories.map((category) => (
        <li key={category.id}>
          <button
            type="button"
            className={`category-tile category-${category.id}`}
            aria-pressed={selected === category.id}
            onClick={() => onSelect(category.id)}
          >
            <span className="category-icon"><StoreIcon name={category.id} size={17} /></span>
            <span>{category.shortLabel}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
