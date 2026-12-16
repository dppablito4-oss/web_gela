import { useMemo, useState } from 'react';
import { CategoryPills } from './components/CategoryPills';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { ServicesSection } from './components/ServicesSection';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { PRODUCTS } from './data/products';
import { useTheme } from './hooks/useTheme';
import type { CategoryId, FilterState, Product } from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'all',
  priceRange: 'all',
  onlyInStock: false,
  sortBy: 'featured',
};

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const countsByCategory = useMemo(() => {
    const counts: Record<CategoryId | 'all', number> = {
      all: PRODUCTS.length,
      cuadernos: 0,
      escritura: 0,
      arte: 0,
      papeleria: 0,
      escolares: 0,
      oficina: 0,
    };

    for (const product of PRODUCTS) {
      counts[product.category] += 1;
    }

    return counts;
  }, []);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(PRODUCTS, filters),
    [filters],
  );

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.onlyInStock ||
    filters.sortBy !== 'featured';

  const activeCategoryDescription =
    filters.category === 'all'
      ? 'Explora cuadernos, escritura, arte, papelería, útiles escolares y artículos de oficina.'
      : CATEGORY_MAP[filters.category]?.description;

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <>
      <a href="#catalogo" className="skip-link">
        Saltar al catálogo
      </a>

      <Header
        search={filters.search}
        onSearchChange={(search) => setFilters((prev) => ({ ...prev, search }))}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        <Hero
          onSelectQuickCategory={(category) =>
            setFilters((prev) => ({ ...prev, category }))
          }
        />

        <section id="catalogo" className="catalog-section" aria-labelledby="catalog-heading">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 id="catalog-heading" className="section-title">
                  Catálogo de librería
                </h2>
                <p className="section-subtitle">{activeCategoryDescription}</p>
              </div>
            </div>

            <CategoryPills
              categories={CATEGORIES}
              selectedCategory={filters.category}
              countsByCategory={countsByCategory}
              onSelectCategory={(category) =>
                setFilters((prev) => ({ ...prev, category }))
              }
            />

            <FilterBar
              priceRange={filters.priceRange}
              onlyInStock={filters.onlyInStock}
              sortBy={filters.sortBy}
              totalResults={filteredProducts.length}
              totalCatalog={PRODUCTS.length}
              hasActiveFilters={hasActiveFilters}
              onPriceRangeChange={(priceRange) =>
                setFilters((prev) => ({ ...prev, priceRange }))
              }
              onOnlyInStockChange={(onlyInStock) =>
                setFilters((prev) => ({ ...prev, onlyInStock }))
              }
              onSortByChange={(sortBy) => setFilters((prev) => ({ ...prev, sortBy }))}
              onResetFilters={handleResetFilters}
            />

            <ProductGrid
              products={filteredProducts}
              searchQuery={filters.search}
              onSelectProduct={setSelectedProduct}
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>

        <ServicesSection />
      </main>

      <Footer />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}

export default App;
