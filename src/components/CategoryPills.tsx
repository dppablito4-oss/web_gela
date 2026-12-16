import type { Category, CategoryId } from '../types/product';

interface CategoryPillsProps {
  categories: Category[];
  selectedCategory: CategoryId | 'all';
  countsByCategory: Record<CategoryId | 'all', number>;
  onSelectCategory: (category: CategoryId | 'all') => void;
}

export function CategoryPills({
  categories,
  selectedCategory,
  countsByCategory,
  onSelectCategory,
}: CategoryPillsProps) {
  return (
    <div className="category-strip" role="group" aria-label="Filtrar por categoría">
      <button
        type="button"
        className="category-pill"
        aria-pressed={selectedCategory === 'all'}
        onClick={() => onSelectCategory('all')}
      >
        <span>Todos</span>
        <span className="pill-count">{countsByCategory.all}</span>
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          type="button"
          className="category-pill"
          aria-pressed={selectedCategory === category.id}
          onClick={() => onSelectCategory(category.id)}
        >
          <span>{category.label}</span>
          <span className="pill-count">{countsByCategory[category.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
