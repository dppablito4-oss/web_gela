import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../types/product';
import { CarouselMiniPdpCard } from './CarouselMiniPdpCard';
import { ProductCard } from './ProductCard';
import { StoreIcon } from './StoreIcon';

interface ProductCarouselProps {
  id?: string;
  headingId: string;
  title: string;
  subtitle?: string;
  products: Product[];
  favoriteIds: string[];
  autoPlayIntervalMs?: number;
  variant?: 'card' | 'mini-pdp';
  pauseOnHover?: boolean;
  onToggleLike: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceElement?: HTMLElement | null) => void;
  sectionClassName?: string;
  embedded?: boolean;
}

export function ProductCarousel({
  id,
  headingId,
  title,
  subtitle,
  products,
  favoriteIds,
  autoPlayIntervalMs = 3800,
  variant = 'card',
  pauseOnHover = true,
  onToggleLike,
  onSelectProduct,
  onAddToCart,
  sectionClassName = '',
  embedded = false,
}: ProductCarouselProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [pageCount, setPageCount] = useState(1);
  const [activeDot, setActiveDot] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [resetTick, setResetTick] = useState(0);

  const getScrollBehavior = (): ScrollBehavior =>
    prefersReducedMotion ? 'auto' : 'smooth';

  const getCardStep = (): number => {
    const track = trackRef.current;
    if (!track) return 260;
    const firstSlide = track.querySelector<HTMLElement>('.carousel-slide');
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '18') || 18;
    return firstSlide ? firstSlide.offsetWidth + gap : 260;
  };

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const stepSize = Math.max(1, getCardStep());
    const dots =
      maxScroll <= 8 ? 1 : Math.max(2, Math.min(products.length, Math.round(maxScroll / stepSize) + 1));

    setPageCount(dots);

    if (maxScroll <= 8) {
      setActiveDot(0);
    } else if (track.scrollLeft >= maxScroll - 10) {
      setActiveDot(dots - 1);
    } else {
      const ratio = track.scrollLeft / maxScroll;
      setActiveDot(Math.min(dots - 1, Math.round(ratio * (dots - 1))));
    }
  }, [products.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measureCarousel();
    const observer = new ResizeObserver(measureCarousel);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureCarousel, products.length]);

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
    const onVisChange = () => {
      setIsTabVisible(document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const scrollRafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== 0) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  const handleTrackScroll = useCallback(() => {
    if (scrollRafRef.current !== 0) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = 0;
      measureCarousel();
    });
  }, [measureCarousel]);

  const isAutoPlaying =
    autoPlayIntervalMs > 0 &&
    pageCount > 1 &&
    isInView &&
    isTabVisible &&
    !(pauseOnHover && isHovered) &&
    !isFocused &&
    !isUserPaused &&
    !prefersReducedMotion;

  const advanceOneProduct = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (maxScroll <= 8) return;

    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    const cardStep = getCardStep();

    if (track.scrollLeft >= maxScroll - 12) {
      track.scrollTo({ left: 0, behavior });
    } else {
      track.scrollTo({ left: Math.min(maxScroll, track.scrollLeft + cardStep), behavior });
    }
  }, []);

  useEffect(() => {
    if (!isAutoPlaying) return;

    const intervalId = window.setInterval(() => {
      advanceOneProduct();
    }, autoPlayIntervalMs);

    return () => window.clearInterval(intervalId);
  }, [advanceOneProduct, autoPlayIntervalMs, isAutoPlaying, resetTick]);

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    setResetTick((prev) => prev + 1);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const cardStep = getCardStep();
    const behavior = getScrollBehavior();

    if (direction === 1) {
      if (track.scrollLeft >= maxScroll - 12) {
        track.scrollTo({ left: 0, behavior });
      } else {
        track.scrollTo({ left: Math.min(maxScroll, track.scrollLeft + cardStep), behavior });
      }
      return;
    }

    if (track.scrollLeft <= 12) {
      track.scrollTo({ left: maxScroll, behavior });
    } else {
      track.scrollTo({ left: Math.max(0, track.scrollLeft - cardStep), behavior });
    }
  };

  const scrollToDot = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    setResetTick((prev) => prev + 1);
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = pageCount <= 1 ? 0 : (index / (pageCount - 1)) * maxScroll;
    track.scrollTo({ left: targetLeft, behavior: getScrollBehavior() });
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const headerElement = (
    <div className="carousel-header">
      <div>
        <h2 id={headingId}>{title}</h2>
        {subtitle && <p className="carousel-subtitle">{subtitle}</p>}
      </div>

      <div className="carousel-controls" role="group" aria-label={`Controles de ${title}`}>
        {autoPlayIntervalMs > 0 && pageCount > 1 && (
          <button
            type="button"
            className="carousel-play-btn"
            aria-pressed={isUserPaused}
            aria-label={
              isUserPaused
                ? `Reanudar avance automático de ${title}`
                : `Pausar avance automático de ${title}`
            }
            title={isUserPaused ? 'Reanudar carrusel' : 'Pausar carrusel'}
            onClick={() => {
              setIsUserPaused((prev) => !prev);
              setResetTick((prev) => prev + 1);
            }}
          >
            <StoreIcon name={isUserPaused ? 'play' : 'pause'} size={17} />
          </button>
        )}

        <div className="carousel-arrows">
          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => scrollByDirection(-1)}
            disabled={pageCount <= 1}
            aria-label="Ver artículo anterior"
          >
            <StoreIcon name="chevronLeft" size={20} />
          </button>
          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => scrollByDirection(1)}
            disabled={pageCount <= 1}
            aria-label="Ver siguiente artículo"
          >
            <StoreIcon name="chevronRight" size={20} />
          </button>
        </div>
      </div>
    </div>
  );

  const trackElement = (
    <div
      ref={trackRef}
      className="carousel-track"
      tabIndex={0}
      aria-label={`Lista deslizable de ${title}`}
      onScroll={handleTrackScroll}
      onTouchStart={() => setResetTick((prev) => prev + 1)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          scrollByDirection(1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          scrollByDirection(-1);
        }
      }}
    >
      {products.map((product) => (
        <div key={product.id} className="carousel-slide">
          {variant === 'mini-pdp' ? (
            <CarouselMiniPdpCard
              product={product}
              isLiked={favoriteIds.includes(product.id)}
              onToggleLike={onToggleLike}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ) : (
            <ProductCard
              product={product}
              isLiked={favoriteIds.includes(product.id)}
              mediaRatio="square"
              compact
              onToggleLike={onToggleLike}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          )}
        </div>
      ))}
    </div>
  );

  const dotsElement =
    pageCount > 1 ? (
      <div
        className={`carousel-dots${isAutoPlaying ? ' is-autoplaying' : ''}`}
        role="group"
        aria-label={`Posiciones de ${title}`}
        style={{ '--carousel-interval': `${autoPlayIntervalMs}ms` } as React.CSSProperties}
      >
        {Array.from({ length: pageCount }, (_, index) => {
          const isCurrent = index === activeDot;
          return (
            <button
              key={index}
              type="button"
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`Ir a posición ${index + 1} de ${pageCount}`}
              className={`carousel-dot${isCurrent ? ' is-active' : ''}`}
              onClick={() => scrollToDot(index)}
            >
              <span className="carousel-dot-pill" aria-hidden="true">
                {isCurrent && isAutoPlaying && (
                  <span key={`fill-${activeDot}-${resetTick}`} className="carousel-dot-fill" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    ) : null;

  if (embedded) {
    return (
      <section
        id={id}
        ref={sectionRef}
        className={`carousel-section-embedded${sectionClassName ? ` ${sectionClassName}` : ''}`}
        aria-labelledby={headingId}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        {headerElement}
        {trackElement}
        {dotsElement}
      </section>
    );
  }

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`carousel-band carousel-band-fullbleed${variant === 'mini-pdp' ? ' carousel-band-mini-pdp' : ''}${sectionClassName ? ` ${sectionClassName}` : ''}`}
      aria-labelledby={headingId}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <div className="container">{headerElement}</div>
      {trackElement}
      {dotsElement && <div className="container">{dotsElement}</div>}
    </section>
  );
}
