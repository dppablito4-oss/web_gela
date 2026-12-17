import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { STOREFRONT } from '../data/storefront';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { RatingStars } from './RatingStars';
import { StoreIcon } from './StoreIcon';

const HERO_INTERVAL_MS = 6000;
const HERO_TRANSITION_MS = 380;

const HERO_HEADLINE_BY_ID: Record<string, string> = {
  'cuaderno-espiral-a4': 'Cuadernos resistentes para cada clase diaria',
  'lapices-grafito-hb': 'Trazos precisos para escribir y bocetar',
  'papel-bond-a4': 'Papel nítido para imprimir y crear',
  'colores-12-tonos': 'Colores intensos para proyectos sin límites',
  'mochila-escolar': 'Todo tu año escolar listo hoy mismo',
  'kit-geometria': 'Precisión exacta para dibujo y geometría',
  'grapadora-escritorio': 'Ordena tu escritorio con útiles duraderos',
};

interface HeroProps {
  products: Product[];
  onHeroVisibilityChange?: (isVisible: boolean) => void;
  onNavigateSection: (sectionId: string) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    selectedOption?: string,
    priceOverride?: number,
    sourceElement?: HTMLElement | null,
  ) => void;
  onSelectProduct: (product: Product) => void;
}

export function Hero({
  products,
  onHeroVisibilityChange,
  onNavigateSection,
  onAddToCart,
  onSelectProduct,
}: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const heroProducts = useMemo(() => products.slice(0, 5), [products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [transitionTick, setTransitionTick] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const safeIndex = heroProducts.length > 0 ? activeIndex % heroProducts.length : 0;
  const activeProduct = heroProducts[safeIndex] ?? null;

  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          onHeroVisibilityChange?.(entry.isIntersecting);
        }
      },
      { threshold: 0.08 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [onHeroVisibilityChange]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setPrefersReducedMotion(mq.matches);
      const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const goToSlide = useCallback(
    (nextIdx: number) => {
      if (heroProducts.length <= 1) return;
      const normalized = ((nextIdx % heroProducts.length) + heroProducts.length) % heroProducts.length;
      if (normalized === safeIndex) return;

      setPrevIndex(safeIndex);
      setActiveIndex(normalized);
      setSelectedVariantIdx(0);
      setQty(1);
      setJustAdded(false);
      setTransitionTick((tick) => tick + 1);

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      transitionTimerRef.current = window.setTimeout(() => {
        setPrevIndex(null);
        transitionTimerRef.current = null;
      }, HERO_TRANSITION_MS);
    },
    [heroProducts.length, safeIndex],
  );

  const isPaused = isHovered || isFocused || !isTabVisible || heroProducts.length <= 1;

  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      goToSlide(safeIndex + 1);
    }, HERO_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [goToSlide, isPaused, safeIndex]);

  const variants = useMemo(() => {
    if (!activeProduct) return [];
    const options = activeProduct.sizeOptions ?? activeProduct.optionVariants ?? [];
    if (options.length > 0) {
      return options.map((opt) => ({
        id: opt.id,
        label: opt.label,
        price: Math.max(0, activeProduct.price + (opt.priceDelta ?? 0)),
      }));
    }
    return [
      {
        id: 'default',
        label: activeProduct.unit,
        price: activeProduct.price,
      },
    ];
  }, [activeProduct]);

  const activeVariant = variants[selectedVariantIdx] ?? variants[0];

  const getProductHeroImage = (product: Product | null) =>
    product?.hoverImage || product?.image || `${import.meta.env.BASE_URL}images/portada-papeleria.webp`;

  const prevProduct = prevIndex !== null ? heroProducts[prevIndex] ?? null : null;
  const reviewCount = activeProduct?.reviewCount ?? 0;
  const hasRealReviews =
    reviewCount > 0 && typeof activeProduct?.rating === 'number' && activeProduct.rating > 0;

  const handleAddHeroToCart = (event: MouseEvent<HTMLButtonElement>) => {
    if (!activeProduct || !activeVariant) return;
    onAddToCart(
      activeProduct,
      qty,
      activeVariant.label,
      activeVariant.price,
      event.currentTarget,
    );
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section
      ref={heroRef}
      className={`store-hero${isPaused ? ' is-paused' : ''}`}
      aria-labelledby="hero-heading"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      onTouchStart={(event) => {
        touchStartXRef.current = event.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStartXRef.current === null) return;
        const endX = event.changedTouches[0]?.clientX;
        if (endX === undefined) return;
        const delta = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(delta) > 48) {
          goToSlide(delta < 0 ? safeIndex + 1 : safeIndex - 1);
        }
      }}
    >
      {/* Full-Bleed Background Photography Layer + Flash Transition */}
      <div className="hero-media" aria-hidden="true">
        {prevProduct && !prefersReducedMotion && (
          <img
            key={`prev-${prevProduct.id}-${transitionTick}`}
            className="hero-image hero-image-exit"
            src={getProductHeroImage(prevProduct)}
            alt=""
            width={1600}
            height={900}
          />
        )}

        <img
          key={`curr-${activeProduct?.id ?? 'fallback'}-${transitionTick}`}
          className={`hero-image${transitionTick > 0 && !prefersReducedMotion ? ' hero-image-enter' : ''}`}
          src={getProductHeroImage(activeProduct)}
          alt=""
          width={1600}
          height={900}
          loading="eager"
          fetchPriority="high"
        />

        {/* Destello visible ~100ms jalando hacia la izquierda entre slides (debajo del blend overlay) */}
        {transitionTick > 0 && !prefersReducedMotion && (
          <div key={`flash-${transitionTick}`} className="hero-pull-flash" />
        )}

        {/* Multi-directional Full-Blend Gradient into Pure Black */}
        <div className="hero-blend-overlay" />
      </div>

      {/* Main Hero Content Area (Mini-PDP libre flotando sobre fondo fundido) */}
      <div className="container hero-content-shell">
        <div className="hero-grid">
          <div
            key={`copy-${activeProduct?.id ?? 'fallback'}-${transitionTick}`}
            className={`hero-pdp-free${transitionTick > 0 && !prefersReducedMotion ? ' hero-copy-enter' : ''}`}
          >
            {activeProduct ? (
              <>
                <div className="hero-eyebrow-row">
                  <button
                    type="button"
                    className="hero-product-eyebrow"
                    onClick={() => onSelectProduct(activeProduct)}
                  >
                    {activeProduct.name}
                  </button>
                  <span className="hero-location-chip">
                    <StoreIcon name="pin" size={13} />
                    <span>Frente a la UNHEVAL · {STOREFRONT.city}</span>
                  </span>
                </div>

                <h1 id="hero-heading" className="hero-heading">
                  {HERO_HEADLINE_BY_ID[activeProduct.id] ?? activeProduct.name}
                </h1>

                <p className="hero-description">{activeProduct.description}</p>

                <div className="hero-price-row">
                  <span className="hero-price">{formatPrice(activeVariant.price)}</span>
                  {activeProduct.previousPrice !== undefined &&
                    activeProduct.previousPrice > activeVariant.price && (
                      <s className="hero-price-prev">
                        {formatPrice(activeProduct.previousPrice)}
                      </s>
                    )}
                  <span className="hero-stock-note">
                    {activeProduct.inStock ? 'En stock · Recojo en tienda' : 'Consultar stock'}
                  </span>
                </div>

                {variants.length > 0 && (
                  <div className="hero-variants-block">
                    <span className="hero-variants-label">
                      {activeProduct.sizeLabel ?? 'Presentación'}:
                    </span>
                    <div className="hero-variants-list" role="group" aria-label="Elegir presentación">
                      {variants.map((variant, idx) => {
                        const isSelected = idx === selectedVariantIdx;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            className={`hero-variant-pill${isSelected ? ' is-selected' : ''}`}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedVariantIdx(idx)}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="hero-actions-row">
                  <div className="hero-qty-stepper" role="group" aria-label="Cantidad">
                    <button
                      type="button"
                      className="hero-qty-btn"
                      onClick={() => setQty((current) => Math.max(1, current - 1))}
                      aria-label="Reducir cantidad"
                    >
                      <StoreIcon name="minus" size={16} />
                    </button>
                    <span className="hero-qty-value">{qty}</span>
                    <button
                      type="button"
                      className="hero-qty-btn"
                      onClick={() => setQty((current) => Math.min(99, current + 1))}
                      aria-label="Aumentar cantidad"
                    >
                      <StoreIcon name="plus" size={16} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className={`hero-primary-cta${justAdded ? ' is-added' : ''}`}
                    onClick={handleAddHeroToCart}
                    disabled={!activeProduct.inStock}
                  >
                    <StoreIcon name={justAdded ? 'check' : 'plus'} size={18} />
                    <span>{justAdded ? 'Agregado al carrito' : 'Agregar al carrito'}</span>
                  </button>

                  <button
                    type="button"
                    className="hero-detail-link"
                    onClick={() => onSelectProduct(activeProduct)}
                  >
                    <span>Ver ficha</span>
                    <StoreIcon name="arrow" size={15} />
                  </button>

                  {heroProducts.length > 1 && (
                    <div
                      className="hero-slide-nav"
                      role="group"
                      aria-label="Cambiar producto destacado"
                    >
                      <button
                        type="button"
                        className="hero-nav-btn"
                        aria-label="Producto destacado anterior"
                        title="Anterior"
                        onClick={() => goToSlide(safeIndex - 1)}
                      >
                        <StoreIcon name="chevronLeft" size={18} />
                      </button>
                      <button
                        type="button"
                        className="hero-nav-btn"
                        aria-label="Siguiente producto destacado"
                        title="Siguiente"
                        onClick={() => goToSlide(safeIndex + 1)}
                      >
                        <StoreIcon name="chevronRight" size={18} />
                      </button>
                    </div>
                  )}
                </div>

                <div className="hero-social-proof">
                  {hasRealReviews ? (
                    <>
                      <RatingStars
                        rating={activeProduct.rating}
                        reviewCount={reviewCount}
                        size={15}
                      />
                      <p className="hero-proof-text">Recojo rápido en mostrador</p>
                    </>
                  ) : (
                    <p className="hero-proof-text">
                      Recojo rápido en mostrador · Frente a la UNHEVAL · {STOREFRONT.city}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="hero-location-chip">
                  <StoreIcon name="pin" size={14} />
                  <span>Frente a la UNHEVAL · {STOREFRONT.city}</span>
                </p>
                <h1 id="hero-heading" className="hero-heading">
                  Útiles, copias y exámenes UNHEVAL en Huánuco
                </h1>
                <p className="hero-description">
                  Explora el catálogo, arma tu lista y coordina tu recojo directo en tienda.
                </p>
                <div className="hero-actions-row">
                  <button
                    type="button"
                    className="hero-primary-cta"
                    onClick={() => onNavigateSection('catalogo')}
                  >
                    <span>Explorar catálogo</span>
                    <StoreIcon name="arrow" size={17} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
