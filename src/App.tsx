import { useMemo, useState } from 'react';
import { CategoryPills } from './components/CategoryPills';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { StoreIcon } from './components/StoreIcon';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { CATEGORIES } from './data/categories';
import { DEMO_PRODUCTS } from './data/demoCatalog';
import { CATEGORY_FEATURES } from './data/storefront';
import { useTheme } from './hooks/useTheme';
import type { CategoryId, FilterState, Product, SortOption } from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'all',
  priceRange: 'all',
  onlyInStock: false,
  sortBy: 'featured',
};

const bestSellers = DEMO_PRODUCTS.filter((product) => product.featured);

function goToCatalog() {
  document.getElementById('catalogo')?.scrollIntoView();
  document.getElementById('catalog-heading')?.focus({ preventScroll: true });
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const products = useMemo(() => filterAndSortProducts(DEMO_PRODUCTS, filters), [filters]);
  const hasFilters = Boolean(filters.search.trim()) || filters.category !== 'all'
    || filters.priceRange !== 'all' || filters.sortBy !== 'featured';

  const resetFilters = () => setFilters(INITIAL_FILTERS);
  const openCategory = (category: CategoryId) => {
    setFilters({ ...INITIAL_FILTERS, category });
    goToCatalog();
  };

  return (
    <div id="inicio">
      <a href="#catalogo" className="skip-link">Saltar al catálogo</a>
      <Header
        search={filters.search}
        onSearchChange={(search) => setFilters((current) => ({ ...current, search }))}
        onSearchSubmit={goToCatalog}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <main className="container">
        <Hero />

        <section id="categorias" className="store-section" aria-labelledby="categories-heading">
          <div className="section-heading">
            <h2 id="categories-heading">Explora por categoría</h2>
          </div>
          <ul className="category-features">
            {CATEGORY_FEATURES.map(({ category, title, image }) => (
              <li key={category}>
                <button type="button" className={`category-feature feature-${category}`} onClick={() => openCategory(category)}>
                  <span>
                    <strong>{title}</strong>
                    <span className="feature-arrow"><StoreIcon name="arrow" size={17} /></span>
                  </span>
                  <img src={`${import.meta.env.BASE_URL}images/${image}`} width="360" height="360" alt="" />
                </button>
              </li>
            ))}
          </ul>
          <CategoryPills
            categories={CATEGORIES}
            selected={filters.category}
            onSelect={openCategory}
          />
        </section>

        <section id="mas-vendidos" className="store-section" aria-labelledby="best-sellers-heading">
          <div className="section-heading">
            <div>
              <h2 id="best-sellers-heading">Los más vendidos</h2>
              <p>Una selección para volver a clases o renovar tu escritorio.</p>
            </div>
            <a className="text-link" href="#catalogo" onClick={resetFilters}>Ver catálogo</a>
          </div>
          <ProductGrid products={bestSellers} onSelectProduct={setSelectedProduct} />
        </section>

        <section id="catalogo" className="store-section catalog-section" aria-labelledby="catalog-heading">
          <div className="section-heading">
            <div>
              <h2 id="catalog-heading" tabIndex={-1}>Catálogo</h2>
              <p>Encuentra tus útiles, materiales y artículos de oficina.</p>
            </div>
          </div>
          <div className="catalog-layout">
            <FilterBar
              category={filters.category}
              priceRange={filters.priceRange}
              hasFilters={hasFilters && products.length > 0}
              onCategoryChange={(category) => setFilters((current) => ({ ...current, category }))}
              onPriceRangeChange={(priceRange) => setFilters((current) => ({ ...current, priceRange }))}
              onReset={() => {
                resetFilters();
                goToCatalog();
              }}
            />
            <div className="catalog-results">
              <div className="results-toolbar">
                <p className="results-count" role="status">
                  {products.length === 1 ? '1 producto' : `${products.length} productos`}
                  {filters.search.trim() && ` para “${filters.search.trim()}”`}
                </p>
                <div className="catalog-field results-sort">
                  <label htmlFor="catalog-sort">Ordenar por</label>
                  <select id="catalog-sort" value={filters.sortBy} onChange={(event) => {
                    const sortBy = event.currentTarget.value as SortOption;
                    setFilters((current) => ({ ...current, sortBy }));
                  }}>
                    <option value="featured">Destacados</option>
                    <option value="price-asc">Menor precio</option>
                    <option value="price-desc">Mayor precio</option>
                    <option value="name-asc">Nombre de A a Z</option>
                  </select>
                </div>
              </div>
              {products.length > 0 ? (
                <ProductGrid products={products} onSelectProduct={setSelectedProduct} />
              ) : (
                <div className="empty-state">
                  <h3>No encontramos productos</h3>
                  <p>Prueba otra búsqueda o limpia los filtros para ver todo el catálogo.</p>
                  <button type="button" className="button button-primary" onClick={() => {
                    resetFilters();
                    goToCatalog();
                  }}>Limpiar filtros</button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  );
}
