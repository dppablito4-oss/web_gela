import { useCallback, useEffect, useRef, useState } from 'react';
import type { Product } from '../types/product';
import { ProductCard } from './ProductCard';
import { StoreIcon } from './StoreIcon';

interface ProductCarouselProps {
  id?: string;
  headingId: string;
  title: string;
  subtitle?: string;
  products: Product[];
  favoriteIds: string[];
  onToggleLike: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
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
  onToggleLike,
  onSelectProduct,
  onAddToCart,
  sectionClassName = '',
  embedded = false,
}: ProductCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [activeDot, setActiveDot] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(products.length > 1);

  const measureCarousel = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const firstSlide = track.querySelector<HTMLElement>('.carousel-slide');
    const slideSpan = firstSlide ? firstSlide.offsetWidth + 16 : Math.max(1, track.clientWidth);
    const stepSize = Math.max(1, Math.floor(track.clientWidth / slideSpan) * slideSpan);
    const dots = maxScroll <= 8 ? 1 : Math.max(2, Math.ceil(maxScroll / stepSize) + 1);

    setPageCount(dots);
    setCanPrev(track.scrollLeft > 8);
    setCanNext(track.scrollLeft < maxScroll - 8);

    if (maxScroll <= 8) {
      setActiveDot(0);
    } else if (track.scrollLeft >= maxScroll - 8) {
      setActiveDot(dots - 1);
    } else {
      const ratio = track.scrollLeft / maxScroll;
      setActiveDot(Math.min(dots - 1, Math.round(ratio * (dots - 1))));
    }
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    measureCarousel();
    const observer = new ResizeObserver(measureCarousel);
    observer.observe(track);
    return () => observer.disconnect();
  }, [measureCarousel, products.length]);

  const scrollByDirection = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const distance = Math.max(260, track.clientWidth * 0.78);
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    track.scrollBy({ left: direction * distance, behavior });
  };

  const scrollToDot = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetLeft = pageCount <= 1 ? 0 : (index / (pageCount - 1)) * maxScroll;
    const behavior = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    track.scrollTo({ left: targetLeft, behavior });
  };

  const content = (
    <>
      <div className="carousel-header">
        <div>
          <h2 id={headingId}>{title}</h2>
          {subtitle && <p className="carousel-subtitle">{subtitle}</p>}
        </div>

        <div className="carousel-arrows" aria-label={`Controles de ${title}`}>
          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => scrollByDirection(-1)}
            disabled={!canPrev}
            aria-label="Ver artículos anteriores"
          >
            <StoreIcon name="chevronLeft" size={20} />
          </button>
          <button
            type="button"
            className="carousel-arrow-btn"
            onClick={() => scrollByDirection(1)}
            disabled={!canNext}
            aria-label="Ver siguientes artículos"
          >
            <StoreIcon name="chevronRight" size={20} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="carousel-track"
        role="region"
        aria-labelledby={headingId}
        tabIndex={0}
        onScroll={measureCarousel}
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
            <ProductCard
              product={product}
              isLiked={favoriteIds.includes(product.id)}
              onToggleLike={onToggleLike}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          </div>
        ))}
      </div>

      {pageCount > 1 && (
        <div className="carousel-dots" role="tablist" aria-label={`Páginas de ${title}`}>
          {Array.from({ length: pageCount }, (_, index) => {
            const isCurrent = index === activeDot;
            return (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Ir al grupo ${index + 1} de ${pageCount}`}
                className={`carousel-dot${isCurrent ? ' is-active' : ''}`}
                onClick={() => scrollToDot(index)}
              />
            );
          })}
        </div>
      )}
    </>
  );

  if (embedded) {
    return (
      <section
        id={id}
        className={`carousel-section-embedded${sectionClassName ? ` ${sectionClassName}` : ''}`}
        aria-labelledby={headingId}
      >
        {content}
      </section>
    );
  }

  return (
    <section
      id={id}
      className={`carousel-band${sectionClassName ? ` ${sectionClassName}` : ''}`}
      aria-labelledby={headingId}
    >
      <div className="container">{content}</div>
    </section>
  );
}
