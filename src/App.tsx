import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryPills } from './components/CategoryPills';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductGrid } from './components/ProductGrid';
import { ServicesSection } from './components/ServicesSection';
import { StatsStrip } from './components/StatsStrip';
import { VisitSection } from './components/VisitSection';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { DEMO_PRODUCTS } from './data/demoCatalog';
import { useTheme } from './hooks/useTheme';
import type {
  CartItem,
  CategoryId,
  FilterState,
  Product,
  ProductReview,
} from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';

const CART_STORAGE_KEY = 'copias-gela-cart-v1';
const REVIEWS_STORAGE_KEY = 'copias-gela-reviews-v1';
const PRODUCT_HASH_PREFIX = '#producto/';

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

function readInitialReviews(): Record<string, ProductReview[]> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProductReview[]>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function getProductIdFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash.startsWith(PRODUCT_HASH_PREFIX)) return null;
  const id = decodeURIComponent(hash.slice(PRODUCT_HASH_PREFIX.length));
  return DEMO_PRODUCTS.some((p) => p.id === id) ? id : null;
}

function scrollToSection(sectionId: string) {
  if (sectionId === 'inicio') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const el = document.getElementById(sectionId);
  el?.scrollIntoView({ behavior: 'smooth' });
  if (sectionId === 'catalogo') {
    document.getElementById('catalog-heading')?.focus({ preventScroll: true });
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [activeProductId, setActiveProductId] = useState<string | null>(getProductIdFromHash);
  const [userReviewsByProduct, setUserReviewsByProduct] =
    useState<Record<string, ProductReview[]>>(readInitialReviews);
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

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(userReviewsByProduct));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [userReviewsByProduct]);

  useEffect(() => {
    const onHashChange = () => {
      const nextId = getProductIdFromHash();
      setActiveProductId(nextId);
      if (nextId) {
        window.scrollTo({ top: 0 });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const enrichedProducts = useMemo<Product[]>(() => {
    return DEMO_PRODUCTS.map((product) => {
      const extraReviews = userReviewsByProduct[product.id] ?? [];
      if (extraReviews.length === 0) return product;

      const combinedReviews = [...extraReviews, ...(product.reviews ?? [])];
      const avg =
        combinedReviews.reduce((sum, item) => sum + item.rating, 0) / combinedReviews.length;

      return {
        ...product,
        reviews: combinedReviews,
        reviewCount: combinedReviews.length,
        rating: Number(avg.toFixed(1)),
      };
    });
  }, [userReviewsByProduct]);

  const activeProduct = useMemo(
    () =>
      activeProductId
        ? enrichedProducts.find((product) => product.id === activeProductId) ?? null
        : null,
    [activeProductId, enrichedProducts],
  );

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    const sameCategory = enrichedProducts.filter(
      (item) => item.id !== activeProduct.id && item.category === activeProduct.category,
    );
    const others = enrichedProducts.filter(
      (item) => item.id !== activeProduct.id && item.category !== activeProduct.category,
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [activeProduct, enrichedProducts]);

  const products = useMemo(
    () => filterAndSortProducts(enrichedProducts, filters),
    [enrichedProducts, filters],
  );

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

  const openProductDetail = useCallback((product: Product) => {
    setActiveProductId(product.id);
    const targetHash = `${PRODUCT_HASH_PREFIX}${encodeURIComponent(product.id)}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (activeProductId) {
        setActiveProductId(null);
        const targetHash = sectionId === 'inicio' ? '#inicio' : `#${sectionId}`;
        window.history.pushState(null, '', targetHash);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => scrollToSection(sectionId));
        });
        return;
      }
      scrollToSection(sectionId);
    },
    [activeProductId],
  );

  const handleSearchSubmit = useCallback(() => {
    navigateToSection('catalogo');
  }, [navigateToSection]);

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
    (
      product: Product,
      quantity = 1,
      selectedSizeLabel?: string,
      priceOverride?: number,
    ) => {
      const chosenOption =
        selectedSizeLabel ?? product.sizeOptions?.[0]?.label ?? undefined;
      const key = chosenOption ? `${product.id}::${chosenOption}` : product.id;

      upsertCartItem({
        key,
        productId: product.id,
        name: product.name,
        categoryLabel: CATEGORY_MAP[product.category]?.label ?? product.category,
        unitPrice: priceOverride ?? product.price,
        unit: product.unit,
        quantity,
        image: product.image,
        selectedOption: chosenOption,
      });
    },
    [upsertCartItem],
  );

  const addReview = useCallback(
    (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => {
      const formattedDate = new Date().toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const newReview: ProductReview = {
        ...review,
        id: `rev-user-${Date.now()}`,
        date: formattedDate,
      };
      setUserReviewsByProduct((current) => ({
        ...current,
        [productId]: [newReview, ...(current[productId] ?? [])],
      }));
    },
    [],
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
      <a
        href="#catalogo"
        className="skip-link"
        onClick={(e) => {
          if (activeProductId) {
            e.preventDefault();
            navigateToSection('catalogo');
          }
        }}
      >
        Saltar al catálogo
      </a>

      <div className="sr-only" aria-live="polite">
        {cartAnnouncement}
      </div>

      <Header
        search={filters.search}
        onSearchChange={(search) => setFilters((current) => ({ ...current, search }))}
        onSearchSubmit={handleSearchSubmit}
        onNavigateSection={navigateToSection}
        theme={theme}
        onToggleTheme={toggleTheme}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main>
        {activeProduct ? (
          <ProductDetailPage
            product={activeProduct}
            relatedProducts={relatedProducts}
            onBack={() => navigateToSection('catalogo')}
            onSelectProduct={openProductDetail}
            onAddToCart={addProductToCart}
            onQuickAddRelated={(product) => addProductToCart(product, 1)}
            onOpenCart={() => setIsCartOpen(true)}
            onAddReview={addReview}
          />
        ) : (
          <>
            <div className="container">
              <Hero theme={theme} />

              <section
                id="catalogo"
                className="catalog-section"
                aria-labelledby="catalog-heading"
              >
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
                    navigateToSection('catalogo');
                  }}
                />

                {products.length > 0 ? (
                  <ProductGrid
                    products={products}
                    onSelectProduct={openProductDetail}
                    onAddToCart={(product) => addProductToCart(product, 1)}
                  />
                ) : (
                  <div className="empty-state">
                    <h3>No encontramos productos con esos filtros</h3>
                    <p>
                      Prueba otro término de búsqueda o limpia los filtros para ver todo el
                      catálogo.
                    </p>
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => {
                        resetFilters();
                        navigateToSection('catalogo');
                      }}
                    >
                      Limpiar filtros
                    </button>
                  </div>
                )}
              </section>
            </div>

            <StatsStrip />

            <ServicesSection
              onAddExamToCart={upsertCartItem}
              onOpenCart={() => setIsCartOpen(true)}
            />

            <VisitSection cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
          </>
        )}
      </main>

      <Footer onNavigateSection={navigateToSection} />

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
