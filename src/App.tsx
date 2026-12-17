import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CategoryPills } from './components/CategoryPills';
import { CookieBanner } from './components/CookieBanner';
import { EmptyState } from './components/EmptyState';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ActiveFilterChips, FacetedFiltersSidebar } from './components/FacetedFiltersSidebar';
import { FaqSection } from './components/FaqSection';
import { FilterBar } from './components/FilterBar';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { Header, SCROLLSPY_LINKS } from './components/Header';
import { Hero } from './components/Hero';
import { MobileStickyCtaBar } from './components/MobileStickyCtaBar';
import { ProductCarousel } from './components/ProductCarousel';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductGrid } from './components/ProductGrid';
import { ProductGridSkeleton } from './components/ProductGridSkeleton';
import { SearchAutocomplete } from './components/SearchAutocomplete';
import { ServicesSection } from './components/ServicesSection';
import { StatsStrip } from './components/StatsStrip';
import { TermsGateModal } from './components/TermsGateModal';
import { VisitSection } from './components/VisitSection';
import { CATEGORIES, CATEGORY_MAP } from './data/categories';
import type { LegalDocId } from './data/legalDocuments';
import { useCatalog } from './hooks/useCatalog';
import { useTheme } from './hooks/useTheme';
import { isSupabaseConfigured } from './lib/supabase';
import type {
  CartItem,
  CategoryId,
  ColorVariant,
  FilterState,
  Product,
  ProductReview,
} from './types/product';
import { filterAndSortProducts } from './utils/filterProducts';
import { triggerFlyToCart } from './utils/flyToCart';

const STORAGE_SUFFIX = isSupabaseConfigured ? '-supabase' : '';
const CART_STORAGE_KEY = `copias-gela-cart-v1${STORAGE_SUFFIX}`;
const ARCHIVED_CART_STORAGE_KEY = `copias-gela-archived-cart-v1${STORAGE_SUFFIX}`;
const FAVORITES_STORAGE_KEY = `copias-gela-favorites-v1${STORAGE_SUFFIX}`;
const REVIEWS_STORAGE_KEY = `copias-gela-reviews-v1${STORAGE_SUFFIX}`;
const PRODUCT_HASH_PREFIX = '#producto/';
const ADMIN_HASH = '#admin';
const TYC_ACCEPTED_KEY = 'copias-gela-tyc-accepted-v1';
const LEGAL_HASH_MAP: Record<string, LegalDocId> = {
  '#terminos': 'terminos',
  '#privacidad': 'privacidad',
  '#cookies': 'cookies',
};
const AdminCmsModal = lazy(() => import('./components/AdminCmsModal').then(({ AdminCmsModal }) => ({
  default: AdminCmsModal,
})));
const LegalModal = lazy(() => import('./components/LegalModal').then(({ LegalModal }) => ({
  default: LegalModal,
})));

function getLegalDocFromHash(): LegalDocId | null {
  if (typeof window === 'undefined') return null;
  return LEGAL_HASH_MAP[window.location.hash] ?? null;
}

const INITIAL_FILTERS: FilterState = {
  search: '',
  category: 'all',
  onlyInStock: false,
  onlyFavorites: false,
  onlyNew: false,
  selectedSizes: [],
  selectedColors: [],
  maxPrice: null,
  sortBy: 'featured',
};

function readStoredArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readStoredCartItems(key: string): CartItem[] {
  return readStoredArray<unknown>(key).flatMap((entry) => {
    if (!entry || typeof entry !== 'object') return [];
    const item = entry as Partial<CartItem>;
    const unitPrice = Number(item.unitPrice);
    const quantity = Number(item.quantity);
    if (
      typeof item.key !== 'string' ||
      !item.key ||
      typeof item.productId !== 'string' ||
      !item.productId ||
      typeof item.name !== 'string' ||
      !item.name ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return [];
    }
    return [
      {
        ...item,
        key: item.key,
        productId: item.productId,
        name: item.name,
        categoryLabel: typeof item.categoryLabel === 'string' ? item.categoryLabel : '',
        unitPrice,
        unit: typeof item.unit === 'string' && item.unit ? item.unit : 'Unidad',
        quantity,
      },
    ];
  });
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
  try {
    return decodeURIComponent(hash.slice(PRODUCT_HASH_PREFIX.length)) || null;
  } catch {
    return null;
  }
}

function scrollElementIntoView(sectionId: string) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const styles = getComputedStyle(document.documentElement);
  const headerOffset = parseFloat(styles.getPropertyValue('--store-header-height')) || 76;
  const searchOffset = parseFloat(styles.getPropertyValue('--store-search-height')) || 74;
  const desiredTop = headerOffset + searchOffset + 12;
  const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - desiredTop);
  window.scrollTo({ top: targetTop, behavior: 'smooth' });

  let settled = false;
  const settle = () => {
    if (settled) return;
    settled = true;
    window.removeEventListener('scrollend', settle);
    const current = document.getElementById(sectionId);
    if (!current) return;
    const delta = current.getBoundingClientRect().top - desiredTop;
    if (Math.abs(delta) > 20) {
      window.scrollTo({
        top: Math.max(0, current.getBoundingClientRect().top + window.scrollY - desiredTop),
        behavior: 'auto',
      });
    }
    window.dispatchEvent(new Event('scroll'));
  };

  window.addEventListener('scrollend', settle, { once: true });
  window.setTimeout(settle, 650);
}

function scrollToSection(sectionId: string) {
  if (sectionId === 'inicio') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  scrollElementIntoView(sectionId);
  if (sectionId === 'catalogo') {
    document.getElementById('catalog-heading')?.focus({ preventScroll: true });
  }
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { catalog, isCatalogLoading, refreshCatalog, saveProduct, deleteProduct } = useCatalog();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [activeProductId, setActiveProductId] = useState<string | null>(getProductIdFromHash);
  const [isAdminOpen, setIsAdminOpen] = useState(() => window.location.hash === ADMIN_HASH);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId | null>(getLegalDocFromHash);
  const [pendingWhatsAppUrl, setPendingWhatsAppUrl] = useState<string | null>(null);
  const [userReviewsByProduct, setUserReviewsByProduct] =
    useState<Record<string, ProductReview[]>>(readInitialReviews);
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStoredCartItems(CART_STORAGE_KEY),
  );
  const [archivedCartItems, setArchivedCartItems] = useState<CartItem[]>(() =>
    readStoredCartItems(ARCHIVED_CART_STORAGE_KEY),
  );
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredArray<string>(FAVORITES_STORAGE_KEY),
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [cartAnnouncement, setCartAnnouncement] = useState('');
  const [cartBumpTick, setCartBumpTick] = useState(0);

  const detailTriggerRef = useRef<{ element: HTMLElement; selector?: string } | null>(null);
  const cartTriggerRef = useRef<HTMLElement | null>(null);
  const cartTriggerKindRef = useRef<'sticky' | 'header' | null>(null);
  const cartBumpTimerRef = useRef<number | null>(null);
  const searchShellRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (cartBumpTimerRef.current !== null) {
        window.clearTimeout(cartBumpTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const shell = searchShellRef.current;
    if (!shell) return;
    const root = document.documentElement;
    const measureSearch = () => {
      root.style.setProperty('--store-search-height', `${shell.offsetHeight}px`);
    };
    measureSearch();
    const observer = new ResizeObserver(measureSearch);
    observer.observe(shell);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--store-search-height');
    };
  }, [activeProductId]);

  useEffect(() => {
    if (catalog.source !== 'supabase' && catalog.source !== 'demo') return;
    if (catalog.products.length === 0) return;

    const byId = new Map(catalog.products.map((product) => [product.id, product]));
    setCartItems((current) => {
      let changed = false;
      const next = current.map((item) => {
        if (item.productId.startsWith('unheval-')) return item;
        const product = byId.get(item.productId);
        if (!product) return item;

        const variants = product.sizeOptions ?? product.optionVariants ?? [];
        const matchedOption = item.selectedOption
          ? variants.find((opt) => opt.label === item.selectedOption)
          : undefined;
        const nextPrice = Math.max(0, product.price + (matchedOption?.priceDelta ?? 0));
        const nextImage = product.image;

        if (
          item.name === product.name &&
          item.unit === product.unit &&
          item.image === nextImage &&
          item.unitPrice === nextPrice
        ) {
          return item;
        }

        changed = true;
        return {
          ...item,
          name: product.name,
          unit: product.unit,
          image: nextImage,
          unitPrice: nextPrice,
        };
      });
      return changed ? next : current;
    });
  }, [catalog.products, catalog.source]);

  const outOfStockProductIds = useMemo(
    () => new Set(catalog.products.filter((product) => !product.inStock).map((product) => product.id)),
    [catalog.products],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ARCHIVED_CART_STORAGE_KEY, JSON.stringify(archivedCartItems));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [archivedCartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [favoriteIds]);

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
      const openAdmin = window.location.hash === ADMIN_HASH;
      const nextLegal = getLegalDocFromHash();
      setActiveProductId(nextId);
      setIsAdminOpen(openAdmin);
      setActiveLegalDoc(nextLegal);
      if (openAdmin) {
        setIsCartOpen(false);
        setIsMobileFiltersOpen(false);
      }
      if (nextId) {
        window.scrollTo({ top: 0 });
      } else if (!openAdmin && !nextLegal && window.location.hash.length > 1) {
        scrollToSection(window.location.hash.slice(1));
      }
    };
    window.addEventListener('hashchange', onHashChange);
    const initialSectionId = window.location.hash.slice(1);
    if (
      initialSectionId &&
      initialSectionId !== 'inicio' &&
      !getProductIdFromHash() &&
      !getLegalDocFromHash() &&
      window.location.hash !== ADMIN_HASH
    ) {
      window.requestAnimationFrame(() => scrollToSection(initialSectionId));
    }
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const enrichedProducts = useMemo<Product[]>(() => {
    return catalog.products.map((product) => {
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
  }, [catalog.products, userReviewsByProduct]);

  const catalogProductIds = useMemo(
    () => new Set(catalog.products.map((product) => product.id)),
    [catalog.products],
  );

  const validFavoriteIds = useMemo(() => {
    if (catalog.source !== 'supabase' && catalog.source !== 'demo') return favoriteIds;
    return favoriteIds.filter((id) => catalogProductIds.has(id));
  }, [catalog.source, catalogProductIds, favoriteIds]);

  const activeProduct = useMemo(
    () =>
      activeProductId
        ? enrichedProducts.find((product) => product.id === activeProductId) ?? null
        : null,
    [activeProductId, enrichedProducts],
  );

  const visibleProductId = activeProduct?.id;
  useEffect(() => {
    if (visibleProductId) document.getElementById('pdp-title')?.focus({ preventScroll: true });
  }, [visibleProductId]);

  const featuredProducts = useMemo(() => {
    const prioritized = enrichedProducts.filter(
      (item) => item.inStock && (item.featured || item.isNew),
    );
    const additional = enrichedProducts.filter(
      (item) => item.inStock && !item.featured && !item.isNew,
    );
    return [...prioritized, ...additional].slice(0, 8);
  }, [enrichedProducts]);

  const sectionLinks = useMemo(
    () => SCROLLSPY_LINKS.filter(({ id }) => id !== 'destacados' || featuredProducts.length > 0),
    [featuredProducts.length],
  );

  const { sizeFacets, colorFacets, priceCeiling } = useMemo(() => {
    const sizes = new Set<string>();
    const colors = new Map<string, ColorVariant>();
    let ceiling = 1;
    for (const product of catalog.products) {
      product.sizeFacets?.forEach((size) => sizes.add(size));
      product.colorVariants?.forEach((color) => colors.set(color.id, color));
      ceiling = Math.max(ceiling, Math.ceil(product.price));
    }
    return { sizeFacets: [...sizes], colorFacets: [...colors.values()], priceCeiling: ceiling };
  }, [catalog.products]);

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
    () => filterAndSortProducts(enrichedProducts, filters, validFavoriteIds),
    [enrichedProducts, filters, validFavoriteIds],
  );

  const activeFacetCount =
    filters.selectedSizes.length +
    filters.selectedColors.length +
    (filters.maxPrice !== null ? 1 : 0);

  const hasFilters =
    Boolean(filters.search.trim()) ||
    filters.category !== 'all' ||
    filters.onlyInStock ||
    filters.onlyFavorites ||
    filters.onlyNew ||
    activeFacetCount > 0 ||
    filters.sortBy !== 'featured';

  const activeCategoryLabel =
    filters.category !== 'all' ? CATEGORY_MAP[filters.category]?.label : undefined;

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const resetFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const selectCategory = useCallback((category: CategoryId | 'all') => {
    setFilters((current) => ({ ...current, category }));
  }, []);

  const toggleSizeFacet = useCallback((size: string) => {
    setFilters((current) => {
      const exists = current.selectedSizes.includes(size);
      return {
        ...current,
        selectedSizes: exists
          ? current.selectedSizes.filter((s) => s !== size)
          : [...current.selectedSizes, size],
      };
    });
  }, []);

  const toggleColorFacet = useCallback((colorId: string) => {
    setFilters((current) => {
      const exists = current.selectedColors.includes(colorId);
      return {
        ...current,
        selectedColors: exists
          ? current.selectedColors.filter((c) => c !== colorId)
          : [...current.selectedColors, colorId],
      };
    });
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavoriteIds((current) => {
      const exists = current.includes(productId);
      const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
      setCartAnnouncement(
        exists ? 'Producto quitado de guardados.' : 'Producto guardado en este navegador.',
      );
      return next;
    });
  }, []);

  const openProductDetail = useCallback(
    (product: Product) => {
      const focused = document.activeElement;
      if (!visibleProductId && focused instanceof HTMLElement) {
        const section = focused.parentElement?.closest('[id]');
        const trigger = focused.dataset.productTrigger;
        detailTriggerRef.current = {
          element: focused,
          selector: section && trigger
            ? `#${CSS.escape(section.id)} [data-product-trigger="${CSS.escape(trigger)}"]`
            : undefined,
        };
      }
      setActiveProductId(product.id);
      const targetHash = `${PRODUCT_HASH_PREFIX}${encodeURIComponent(product.id)}`;
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }
      window.scrollTo({ top: 0 });
    },
    [visibleProductId],
  );

  const closeProductDetail = useCallback(() => {
    setActiveProductId(null);
    window.history.replaceState(null, '', '#catalogo');
    window.requestAnimationFrame(() => {
      const trigger = detailTriggerRef.current;
      detailTriggerRef.current = null;
      const target = trigger?.element.isConnected && trigger.element !== document.body
        ? trigger.element
        : trigger?.selector && document.querySelector<HTMLElement>(trigger.selector);
      if (target) target.focus();
      else scrollToSection('catalogo');
    });
  }, []);

  useEffect(() => {
    if (!visibleProductId || isCartOpen || isAdminOpen || activeLegalDoc || pendingWhatsAppUrl) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      closeProductDetail();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visibleProductId, isCartOpen, isAdminOpen, activeLegalDoc, pendingWhatsAppUrl, closeProductDetail]);

  const closeAdmin = useCallback(() => {
    setIsAdminOpen(false);
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }, []);

  const openLegalDoc = useCallback((doc: LegalDocId) => {
    setActiveLegalDoc(doc);
  }, []);

  const closeLegalDoc = useCallback(() => {
    setActiveLegalDoc(null);
    if (getLegalDocFromHash()) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  const handleWhatsAppAction = useCallback(
    (url: string, event: MouseEvent<HTMLAnchorElement>) => {
      let accepted = false;
      try {
        accepted = window.localStorage.getItem(TYC_ACCEPTED_KEY) === '1';
      } catch {
        accepted = false;
      }
      if (accepted) return;
      event.preventDefault();
      setPendingWhatsAppUrl(url);
    },
    [],
  );

  const handleAcceptTerms = useCallback(() => {
    try {
      window.localStorage.setItem(TYC_ACCEPTED_KEY, '1');
    } catch {
      // Ignora si localStorage está restringido
    }
    const targetUrl = pendingWhatsAppUrl;
    setPendingWhatsAppUrl(null);
    if (targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  }, [pendingWhatsAppUrl]);

  const navigateToSection = useCallback(
    (sectionId: string) => {
      if (activeProductId) {
        setActiveProductId(null);
        const targetHash = sectionId === 'inicio' ? '#inicio' : `#${sectionId}`;
        window.history.pushState(null, '', targetHash);
        if (sectionId === 'inicio') {
          window.scrollTo({ top: 0 });
        } else {
          window.requestAnimationFrame(() => {
            scrollToSection(sectionId);
          });
        }
        return;
      }
      scrollToSection(sectionId);
    },
    [activeProductId],
  );

  const handleSearchSubmit = useCallback(() => {
    navigateToSection('catalogo');
  }, [navigateToSection]);

  const handleFilterFavorites = useCallback(() => {
    setFilters({ ...INITIAL_FILTERS, onlyFavorites: true });
    navigateToSection('catalogo');
  }, [navigateToSection]);

  const handleFilterCategoryFromExternal = useCallback(
    (category: CategoryId) => {
      setFilters({ ...INITIAL_FILTERS, category });
      navigateToSection('catalogo');
    },
    [navigateToSection],
  );

  const upsertCartItem = useCallback(
    (
      incoming: CartItem,
      options?: { animate?: boolean; sourceElement?: HTMLElement | null },
    ) => {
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

      if (options?.animate !== false) {
        const didFly = triggerFlyToCart({
          imageSrc: incoming.image,
          sourceElement: options?.sourceElement,
        });
        if (cartBumpTimerRef.current !== null) {
          window.clearTimeout(cartBumpTimerRef.current);
        }
        cartBumpTimerRef.current = window.setTimeout(
          () => {
            setCartBumpTick((tick) => tick + 1);
            cartBumpTimerRef.current = null;
          },
          didFly ? 460 : 0,
        );
      }
    },
    [],
  );

  const addProductToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      selectedSizeLabel?: string,
      priceOverride?: number,
      selectedColor?: ColorVariant,
      sourceElement?: HTMLElement | null,
    ) => {
      if (!product.inStock) return;
      const standardOption = product.sizeOptions?.[0];
      const chosenOption = selectedSizeLabel ?? standardOption?.label ?? product.unit;
      const keyParts = [product.id];
      if (chosenOption) keyParts.push(chosenOption);
      if (selectedColor) keyParts.push(selectedColor.id);
      const key = keyParts.join('::');

      upsertCartItem(
        {
          key,
          productId: product.id,
          name: product.name,
          categoryLabel: CATEGORY_MAP[product.category]?.label ?? product.category,
          unitPrice: priceOverride ?? Math.max(0, product.price + (standardOption?.priceDelta ?? 0)),
          unit: product.unit,
          quantity,
          image: product.image,
          selectedColor,
          selectedOption: chosenOption,
        },
        { sourceElement },
      );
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

  const archiveCartItem = useCallback(
    (key: string) => {
      const target = cartItems.find((item) => item.key === key);
      if (!target) return;
      setCartItems((current) => current.filter((item) => item.key !== key));
      setArchivedCartItems((archived) => [
        target,
        ...archived.filter((item) => item.key !== key),
      ]);
      setCartAnnouncement(`${target.name} archivado para después.`);
    },
    [cartItems],
  );

  const restoreArchivedItem = useCallback(
    (key: string) => {
      const target = archivedCartItems.find((item) => item.key === key);
      if (!target) return;
      setArchivedCartItems((archived) => archived.filter((item) => item.key !== key));
      upsertCartItem(target, { animate: false });
    },
    [archivedCartItems, upsertCartItem],
  );

  const removeArchivedItem = useCallback((key: string) => {
    setArchivedCartItems((archived) => archived.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const openCart = useCallback(() => {
    const focused = document.activeElement;
    cartTriggerRef.current = focused instanceof HTMLElement ? focused : null;
    cartTriggerKindRef.current =
      focused instanceof HTMLElement
        ? focused.classList.contains('mobile-home-sticky-btn')
          ? 'sticky'
          : focused.classList.contains('header-cart-trigger')
            ? 'header'
            : null
        : null;
    setIsMobileFiltersOpen(false);
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
    window.requestAnimationFrame(() => {
      const trigger = cartTriggerRef.current;
      const triggerKind = cartTriggerKindRef.current;
      cartTriggerRef.current = null;
      cartTriggerKindRef.current = null;

      if (trigger?.isConnected && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
        return;
      }

      const selectors = [
        triggerKind === 'sticky' ? '.mobile-home-sticky-btn' : null,
        triggerKind === 'header' ? '.header-cart-trigger' : null,
        '.mobile-home-sticky-btn',
        '.header-cart-trigger',
      ].filter((selector): selector is string => Boolean(selector));

      for (const selector of selectors) {
        const candidate = document.querySelector<HTMLElement>(selector);
        if (candidate && candidate.getClientRects().length > 0) {
          candidate.focus({ preventScroll: true });
          return;
        }
      }
    });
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
        onNavigateSection={navigateToSection}
        sectionLinks={sectionLinks}
        isProductDetail={Boolean(activeProductId)}
        cartCount={cartCount}
        cartBumpTick={cartBumpTick}
        onOpenCart={openCart}
        isFiltersOpen={isMobileFiltersOpen}
        activeFiltersCount={
          activeFacetCount +
          (filters.onlyInStock ? 1 : 0) +
          (filters.onlyNew ? 1 : 0) +
          (filters.onlyFavorites ? 1 : 0)
        }
        filtersDrawerId="catalog-facets-drawer"
        onToggleFilters={() => setIsMobileFiltersOpen((open) => !open)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        {activeProduct ? (
          <>
            <div ref={searchShellRef} className="sticky-search-shell is-stuck">
              <div className="container sticky-search-inner">
                <SearchAutocomplete
                  value={filters.search}
                  products={enrichedProducts}
                  onChange={(search) => setFilters((current) => ({ ...current, search }))}
                  onSubmit={handleSearchSubmit}
                  onSelectProduct={openProductDetail}
                  onSelectCategory={handleFilterCategoryFromExternal}
                />
              </div>
            </div>
            <ProductDetailPage
              key={activeProduct.id}
              product={activeProduct}
              relatedProducts={relatedProducts}
              favoriteIds={validFavoriteIds}
              isCartOpen={isCartOpen}
              onToggleLike={toggleFavorite}
              onBack={closeProductDetail}
              onGoHome={() => navigateToSection('inicio')}
              onSelectCategory={handleFilterCategoryFromExternal}
              onSelectProduct={openProductDetail}
              onAddToCart={addProductToCart}
              onQuickAddRelated={(product, sourceElement) =>
                addProductToCart(product, 1, undefined, undefined, undefined, sourceElement)
              }
              onOpenCart={openCart}
              onAddReview={addReview}
            />
          </>
        ) : activeProductId ? (
          <div className="container pdp-page">
            {isCatalogLoading && catalog.products.length === 0 ? (
              <div className="empty-state" role="status" aria-busy="true">
                <p>Cargando ficha del producto…</p>
              </div>
            ) : (
              <EmptyState
                variant="search"
                title="Producto no encontrado"
                description="Este artículo ya no está disponible o cambió de enlace."
                actionLabel="Volver al catálogo"
                onAction={() => {
                  setActiveProductId(null);
                  window.history.replaceState(null, '', '#catalogo');
                  scrollToSection('catalogo');
                }}
              />
            )}
          </div>
        ) : (
          <>
            <Hero
              products={featuredProducts}
              onHeroVisibilityChange={setIsHeroVisible}
              onNavigateSection={navigateToSection}
              onAddToCart={(product, quantity, selectedOption, priceOverride, sourceElement) =>
                addProductToCart(product, quantity, selectedOption, priceOverride, undefined, sourceElement)
              }
              onSelectProduct={openProductDetail}
            />

            <div
              ref={searchShellRef}
              className={`sticky-search-shell${!isHeroVisible ? ' is-stuck' : ''}`}
            >
              <div className="container sticky-search-inner">
                <SearchAutocomplete
                  value={filters.search}
                  products={enrichedProducts}
                  onChange={(search) => setFilters((current) => ({ ...current, search }))}
                  onSubmit={handleSearchSubmit}
                  onSelectProduct={openProductDetail}
                  onSelectCategory={handleFilterCategoryFromExternal}
                />
              </div>
            </div>

            <div className="container catalog-container">
              <section
                id="catalogo"
                className="catalog-section"
                aria-labelledby="catalog-heading"
              >
                <div className="section-heading">
                  <div>
                    <h2 id="catalog-heading" tabIndex={-1}>
                      Catálogo escolar y de oficina
                    </h2>
                    <p>
                      {catalog.source === 'demo'
                        ? 'Catálogo de muestra. Pasa el cursor sobre cualquier producto para ver otra vista y agrégalo al instante.'
                        : 'Consulta precios y disponibilidad con la tienda antes de coordinar el recojo.'}
                    </p>
                  </div>
                </div>

                {catalog.source === 'cache' && (
                  <p role="status">
                    Se muestra la última copia guardada del catálogo.{' '}
                    <button type="button" className="text-link" disabled={isCatalogLoading}
                      onClick={() => void refreshCatalog()}>
                      {isCatalogLoading ? 'Actualizando…' : 'Reintentar conexión'}
                    </button>
                  </p>
                )}

                <CategoryPills
                  categories={CATEGORIES}
                  selected={filters.category}
                  onlyNew={filters.onlyNew}
                  onlyFavorites={filters.onlyFavorites}
                  onlyInStock={filters.onlyInStock}
                  favoriteCount={validFavoriteIds.length}
                  onSelect={selectCategory}
                  onToggleNew={() =>
                    setFilters((current) => ({ ...current, onlyNew: !current.onlyNew }))
                  }
                  onToggleFavorites={() =>
                    setFilters((current) => ({
                      ...current,
                      onlyFavorites: !current.onlyFavorites,
                    }))
                  }
                  onToggleInStock={() =>
                    setFilters((current) => ({ ...current, onlyInStock: !current.onlyInStock }))
                  }
                  onClearPills={() =>
                    setFilters((current) => ({
                      ...current,
                      category: 'all',
                      onlyNew: false,
                      onlyFavorites: false,
                      onlyInStock: false,
                    }))
                  }
                />

                <div className="catalog-main">
                  <FilterBar
                    sortBy={filters.sortBy}
                    resultsCount={products.length}
                    searchQuery={filters.search}
                    activeCategoryLabel={activeCategoryLabel}
                    activeFacetCount={activeFacetCount}
                    hasFilters={hasFilters && products.length > 0}
                    isMobileFiltersOpen={isMobileFiltersOpen}
                    mobileFiltersId="catalog-facets-drawer"
                    onSortByChange={(sortBy) =>
                      setFilters((current) => ({ ...current, sortBy }))
                    }
                    onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
                    onReset={() => {
                      resetFilters();
                      navigateToSection('catalogo');
                    }}
                  />

                  <ActiveFilterChips
                    filters={filters}
                    colorFacets={colorFacets}
                    onClearSearch={() =>
                      setFilters((current) => ({ ...current, search: '' }))
                    }
                    onClearCategory={() =>
                      setFilters((current) => ({ ...current, category: 'all' }))
                    }
                    onClearNew={() =>
                      setFilters((current) => ({ ...current, onlyNew: false }))
                    }
                    onClearFavorites={() =>
                      setFilters((current) => ({ ...current, onlyFavorites: false }))
                    }
                    onClearInStock={() =>
                      setFilters((current) => ({ ...current, onlyInStock: false }))
                    }
                    onRemoveSize={toggleSizeFacet}
                    onRemoveColor={toggleColorFacet}
                    onResetPrice={() =>
                      setFilters((current) => ({ ...current, maxPrice: null }))
                    }
                    onResetAll={resetFilters}
                  />

                  {isCatalogLoading && catalog.products.length === 0 ? (
                    <ProductGridSkeleton />
                  ) : catalog.source === 'unavailable' ? (
                    <EmptyState
                      variant="search"
                      title="No pudimos cargar el catálogo"
                      description="Intenta conectarte nuevamente para consultar los productos."
                      actionLabel="Reintentar"
                      onAction={() => void refreshCatalog()}
                    />
                  ) : catalog.products.length === 0 ? (
                    <p role="status">Por el momento no hay productos publicados en el catálogo.</p>
                  ) : products.length > 0 ? (
                    <ProductGrid
                      products={products}
                      favoriteIds={validFavoriteIds}
                      onToggleLike={toggleFavorite}
                      onSelectProduct={openProductDetail}
                      onAddToCart={(product, sourceElement) =>
                        addProductToCart(product, 1, undefined, undefined, undefined, sourceElement)
                      }
                    />
                  ) : filters.onlyFavorites && validFavoriteIds.length === 0 ? (
                    <EmptyState
                      variant="favorites"
                      title="Aún no tienes productos guardados"
                      description="Toca el ícono de corazón en cualquier artículo para guardarlo aquí en tu navegador sin necesidad de cuenta."
                      actionLabel="Ver todo el catálogo"
                      onAction={resetFilters}
                    />
                  ) : (
                    <EmptyState
                      variant="search"
                      title="No encontramos productos con esos filtros"
                      description="Prueba limpiar los filtros de tamaño, color o precio para explorar todo el surtido de Copias Gela."
                      actionLabel="Limpiar filtros"
                      onAction={() => {
                        resetFilters();
                        navigateToSection('catalogo');
                      }}
                    />
                  )}
                </div>
              </section>
            </div>

            {featuredProducts.length > 0 && (
              <ProductCarousel
                id="destacados"
                headingId="featured-carousel-heading"
                title="Selección del mostrador"
                subtitle="Útiles y básicos listos para sumar a tu pedido."
                products={featuredProducts}
                favoriteIds={validFavoriteIds}
                autoPlayIntervalMs={3800}
                variant="mini-pdp"
                pauseOnHover={true}
                onToggleLike={toggleFavorite}
                onSelectProduct={openProductDetail}
                onAddToCart={(product, sourceElement) =>
                  addProductToCart(product, 1, undefined, undefined, undefined, sourceElement)
                }
              />
            )}

            <ServicesSection onAddExamToCart={upsertCartItem} onOpenCart={openCart} />

            <FaqSection />

            <VisitSection
              cartCount={cartCount}
              onOpenCart={openCart}
              onWhatsAppAction={handleWhatsAppAction}
            />

            <StatsStrip />
          </>
        )}
      </main>

      <FacetedFiltersSidebar
        id="catalog-facets-drawer"
        filters={filters}
        resultsCount={products.length}
        activeFacetCount={activeFacetCount}
        isOpen={isMobileFiltersOpen}
        sizeFacets={sizeFacets}
        colorFacets={colorFacets}
        priceCeiling={priceCeiling}
        sectionLinks={sectionLinks}
        onNavigateSection={navigateToSection}
        onClose={() => setIsMobileFiltersOpen(false)}
        onToggleInStock={() =>
          setFilters((current) => ({ ...current, onlyInStock: !current.onlyInStock }))
        }
        onToggleNew={() =>
          setFilters((current) => ({ ...current, onlyNew: !current.onlyNew }))
        }
        onToggleFavorites={() =>
          setFilters((current) => ({ ...current, onlyFavorites: !current.onlyFavorites }))
        }
        onToggleSize={toggleSizeFacet}
        onToggleColor={toggleColorFacet}
        onMaxPriceChange={(maxPrice) =>
          setFilters((current) => ({ ...current, maxPrice }))
        }
        onReset={() =>
          setFilters((current) => ({
            ...current,
            onlyInStock: false,
            onlyNew: false,
            onlyFavorites: false,
            selectedSizes: [],
            selectedColors: [],
            maxPrice: null,
          }))
        }
      />

      <Footer
        theme={theme}
        hasFeaturedProducts={featuredProducts.length > 0}
        adminHref={isSupabaseConfigured ? ADMIN_HASH : undefined}
        onNavigateSection={navigateToSection}
        onSelectCategory={handleFilterCategoryFromExternal}
        onFilterFavorites={handleFilterFavorites}
        onOpenCart={openCart}
        onOpenLegalDoc={openLegalDoc}
        onWhatsAppAction={handleWhatsAppAction}
      />

      <FloatingActions
        isCartOpen={isCartOpen}
        hasMobileStickyBar={Boolean(activeProduct) || (!activeProductId && !isHeroVisible)}
        onWhatsAppAction={handleWhatsAppAction}
      />

      <MobileStickyCtaBar
        visible={!activeProductId && !isHeroVisible && !isCartOpen}
        cartCount={cartCount}
        onExploreCatalog={() => navigateToSection('catalogo')}
        onOpenCart={openCart}
        onWhatsAppAction={handleWhatsAppAction}
      />

      <CookieBanner
        hasMobileStickyBar={Boolean(activeProduct) || (!activeProductId && !isHeroVisible)}
        onOpenCookiesPolicy={() => openLegalDoc('cookies')}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        archivedItems={archivedCartItems}
        outOfStockProductIds={outOfStockProductIds}
        onClose={closeCart}
        onUpdateQuantity={updateCartQuantity}
        onArchiveItem={archiveCartItem}
        onRestoreArchivedItem={restoreArchivedItem}
        onRemoveArchivedItem={removeArchivedItem}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
        onWhatsAppAction={handleWhatsAppAction}
      />

      {pendingWhatsAppUrl && (
        <TermsGateModal
          onOpenLegalDoc={openLegalDoc}
          onAccept={handleAcceptTerms}
          onCancel={() => setPendingWhatsAppUrl(null)}
        />
      )}

      {activeLegalDoc && (
        <ErrorBoundary
          inline
          fallbackTitle="No se pudo abrir el documento legal"
          fallbackDescription="Recarga la página para volver a intentarlo."
        >
          <Suspense fallback={<p className="sr-only" role="status">Abriendo documento legal…</p>}>
            <LegalModal
              activeDoc={activeLegalDoc}
              onSelectDoc={openLegalDoc}
              onClose={closeLegalDoc}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {isAdminOpen && (
        <ErrorBoundary
          inline
          fallbackTitle="No se pudo cargar el panel de administración"
          fallbackDescription="Verifica tu conexión o recarga la página para intentarlo nuevamente."
        >
          <Suspense fallback={<p className="sr-only" role="status">Abriendo administración…</p>}>
            <AdminCmsModal
              products={catalog.products}
              catalogSource={catalog.source}
              isCatalogLoading={isCatalogLoading}
              onRetry={() => void refreshCatalog()}
              onClose={closeAdmin}
              onSaveProduct={saveProduct}
              onDeleteProduct={deleteProduct}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
