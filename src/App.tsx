import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryPills } from './components/CategoryPills';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { ServicesSection } from './components/ServicesSection';
import { VisitSection } from './components/VisitSection';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { DEMO_PRODUCTS } from './data/demoCatalog';
import { useTheme } from './hooks/useTheme';
import type { CartItem, CategoryId, FilterState, Product } from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';

const CART_STORAGE_KEY = 'copias-gela-cart-v1';

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'all',
  priceRange: 'all',
  onlyInStock: false,
  sortBy: 'featured',
};

function readInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function goToCatalog() {
  document.getElementById('catalogo')?.scrollIntoView();
  document.getElementById('catalog-heading')?.focus({ preventScroll: true });
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>(readInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartAnnouncement, setCartAnnouncement] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [cartItems]);

  const products = useMemo(() => filterAndSortProducts(DEMO_PRODUCTS, filters), [filters]);
  const hasFilters =
    Boolean(filters.search.trim()) ||
    filters.category !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.sortBy !== 'featured';

  const activeCategoryLabel =
    filters.category !== 'all' ? CATEGORY_MAP[filters.category]?.label : undefined;

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const selectCategory = (category: CategoryId | 'all') => {
    setFilters((current) => ({ ...current, category }));
  };

  const upsertCartItem = useCallback((incoming: CartItem) => {
    setCartItems((current) => {
      const existingIndex = current.findIndex((item) => item.key === incoming.key);
      if (existingIndex === -1) {
        return [...current, incoming];
      }
      return current.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: Math.min(99, item.quantity + incoming.quantity) }
          : item,
      );
    });
    setCartAnnouncement(`${incoming.name} agregado al pedido.`);
  }, []);

  const addProductToCart = useCallback(
    (product: Product, quantity = 1) => {
      upsertCartItem({
        key: product.id,
        productId: product.id,
        name: product.name,
        categoryLabel: CATEGORY_MAP[product.category]?.label ?? product.category,
        unitPrice: product.price,
        unit: product.unit,
        quantity,
        image: product.image,
      });
    },
    [upsertCartItem],
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    setCartItems((current) => {
      if (quantity <= 0) {
        return current.filter((item) => item.key !== key);
      }
      return current.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(99, quantity) } : item,
      );
    });
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setCartItems((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  return (
    <div id="inicio" className="app-shell">
      <a href="#catalogo" className="skip-link">
        Saltar al catálogo
      </a>

      <div className="sr-only" aria-live="polite">
        {cartAnnouncement}
      </div>

      <Header
        search={filters.search}
        onSearchChange={(search) => setFilters((current) => ({ ...current, search }))}
        onSearchSubmit={goToCatalog}
        theme={theme}
        onToggleTheme={toggleTheme}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        <div className="container">
          <Hero />

          <section id="catalogo" className="catalog-section" aria-labelledby="catalog-heading">
            <div className="section-heading">
              <div>
                <h2 id="catalog-heading" tabIndex={-1}>
                  Catálogo de librería y útiles
                </h2>
                <p>
                  Filtra por categoría o busca el artículo que necesitas para el colegio, la
                  universidad o tu escritorio.
                </p>
              </div>
            </div>

            <CategoryPills
              categories={CATEGORIES}
              selected={filters.category}
              onSelect={selectCategory}
            />

            <FilterBar
              priceRange={filters.priceRange}
              sortBy={filters.sortBy}
              resultsCount={products.length}
              searchQuery={filters.search}
              activeCategoryLabel={activeCategoryLabel}
              hasFilters={hasFilters && products.length > 0}
              onPriceRangeChange={(priceRange) =>
                setFilters((current) => ({ ...current, priceRange }))
              }
              onSortByChange={(sortBy) => setFilters((current) => ({ ...current, sortBy }))}
              onReset={() => {
                resetFilters();
                goToCatalog();
              }}
            />

            {products.length > 0 ? (
              <ProductGrid
                products={products}
                onSelectProduct={setSelectedProduct}
                onAddToCart={(product) => addProductToCart(product, 1)}
              />
            ) : (
              <div className="empty-state">
                <h3>No encontramos productos con esos filtros</h3>
                <p>Prueba otro término de búsqueda o limpia los filtros para ver todo el catálogo.</p>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => {
                    resetFilters();
                    goToCatalog();
                  }}
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </section>
        </div>

        <ServicesSection
          onAddExamToCart={upsertCartItem}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <VisitSection cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
      </main>

      <Footer />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addProductToCart}
          onOpenCart={() => setIsCartOpen(true)}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
      />
    </div>
  );
}
