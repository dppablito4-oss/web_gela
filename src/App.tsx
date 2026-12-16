import { useEffect, useMemo, useState } from 'react';
import { AdminCmsModal } from './components/AdminCmsModal';
import { CartDrawer } from './components/CartDrawer';
import { CategoryPills } from './components/CategoryPills';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { ServicesSection } from './components/ServicesSection';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import { PRODUCTS as DEFAULT_PRODUCTS } from './data/products';
import { useTheme } from './hooks/useTheme';
import {
  deleteProductRecord,
  fetchCatalogProducts,
  resetLocalCatalog,
  saveProductRecord,
} from './services/catalogService';
import type { CartItem, CategoryId, FilterState, Product } from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'all',
  priceRange: 'all',
  onlyInStock: false,
  sortBy: 'featured',
};

const CART_STORAGE_KEY = 'copias-gela-cart-v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [catalogSource, setCatalogSource] = useState<'supabase' | 'local'>('local');
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchCatalogProducts().then((result) => {
      if (!active) return;
      setProducts(result.products);
      setCatalogSource(result.source);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [cartItems]);

  const countsByCategory = useMemo(() => {
    const counts: Record<CategoryId | 'all', number> = {
      all: products.length,
      cuadernos: 0,
      escritura: 0,
      arte: 0,
      papeleria: 0,
      escolares: 0,
      oficina: 0,
    };

    for (const product of products) {
      counts[product.category] += 1;
    }

    return counts;
  }, [products]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters],
  );

  const totalCartUnits = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.priceRange !== 'all' ||
    filters.onlyInStock ||
    filters.sortBy !== 'featured';

  const activeCategoryDescription =
    filters.category === 'all'
      ? 'Explora cuadernos, escritura, arte, papelería (Report y Milenium), útiles escolares y oficina.'
      : CATEGORY_MAP[filters.category]?.description;

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.key === newItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === newItem.key
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item,
        );
      }
      return [...prev, newItem];
    });
  };

  const handleUpdateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item)),
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSaveProduct = async (product: Product) => {
    const result = await saveProductRecord(product, products);
    setProducts(result.products);
    setCatalogSource(result.savedTo);
  };

  const handleDeleteProduct = async (productId: string) => {
    const result = await deleteProductRecord(productId, products);
    setProducts(result.products);
    setCatalogSource(result.savedTo);
  };

  const handleResetCatalog = () => {
    setProducts(resetLocalCatalog());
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
        cartCount={totalCartUnits}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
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
              totalCatalog={products.length}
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

        <ServicesSection onAddExamToCart={handleAddToCart} />
      </main>

      <Footer />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />

      <AdminCmsModal
        isOpen={isAdminOpen}
        products={products}
        catalogSource={catalogSource}
        onClose={() => setIsAdminOpen(false)}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetCatalog={handleResetCatalog}
      />
    </>
  );
}

export default App;
