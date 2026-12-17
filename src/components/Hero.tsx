import { useEffect, useRef } from 'react';
import { STOREFRONT } from '../data/storefront';
import { StoreIcon } from './StoreIcon';

interface HeroProps {
  onHeroVisibilityChange?: (isVisible: boolean) => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Hero({ onHeroVisibilityChange, onNavigateSection }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);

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

  return (
    <section ref={heroRef} className="store-hero" aria-labelledby="hero-heading">
      <div className="hero-media" aria-hidden="true">
        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}images/portada-papeleria.webp`}
          alt=""
          width={1200}
          height={800}
          loading="eager"
          fetchPriority="high"
        />
      </div>

      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-content">
        <p className="hero-location">
          <StoreIcon name="pin" size={17} brand />
          <span>Frente a la UNHEVAL · {STOREFRONT.city}</span>
        </p>

        <h1 id="hero-heading" className="hero-heading">
          Útiles, copias y exámenes UNHEVAL en Huánuco
        </h1>

        <p className="hero-description">
          Explora el catálogo, arma tu lista y consulta disponibilidad para recoger en tienda.
        </p>

        <div className="hero-actions">
          <a
            className="button button-primary hero-primary-btn"
            href="#catalogo"
            onClick={(event) => {
              event.preventDefault();
              onNavigateSection('catalogo');
            }}
          >
            Explorar catálogo
          </a>

          <a
            className="button button-ghost hero-secondary-btn"
            href="#servicios"
            onClick={(event) => {
              event.preventDefault();
              onNavigateSection('servicios');
            }}
          >
            <span>Pedir exámenes UNHEVAL</span>
            <StoreIcon name="arrow" size={17} brand />
          </a>
        </div>
      </div>
    </section>
  );
}
