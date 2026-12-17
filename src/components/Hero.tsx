import { useEffect, useState } from 'react';
import { STOREFRONT } from '../data/storefront';
import type { ThemeMode } from '../hooks/useTheme';
import Magnet from './reactbits/Magnet';
import ShapeGrid from './reactbits/ShapeGrid';
import SplitText from './reactbits/SplitText';
import { StoreIcon } from './StoreIcon';

interface HeroProps {
  theme: ThemeMode;
}

export function Hero({ theme }: HeroProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const gridLineColor =
    theme === 'dark' ? 'rgba(255, 255, 255, 0.07)' : 'rgba(255, 255, 255, 0.1)';
  const gridHoverColor = '#d92b43';
  const gridHoverFill = 'rgba(217, 43, 67, 0.14)';

  return (
    <section className="store-hero" aria-labelledby="hero-heading">
      <div className="hero-media" aria-hidden="true">
        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}images/portada-papeleria.webp`}
          alt="Cuaderno espiral naranja, hojas cuadriculadas, lápices de colores, regla de madera y clips sobre escritorio oscuro en Copias Gela"
          width={1200}
          height={800}
          fetchPriority="high"
        />
      </div>

      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-bg-layer" aria-hidden="true">
        <ShapeGrid
          shape="square"
          cellSize={48}
          lineWidth={1}
          direction="diagonal"
          speed={0.2}
          lineColor={gridLineColor}
          hoverColor={gridHoverColor}
          hoverFillColor={gridHoverFill}
          fillOpacity={0.3}
          opacity={0.24}
          fade={0.35}
          backgroundColor="transparent"
          paused={prefersReducedMotion}
        />
      </div>

      <div className="hero-content">
        <p className="hero-location">
          <StoreIcon name="pin" size={16} />
          <span>Frente a la UNHEVAL · {STOREFRONT.city}</span>
        </p>

        <SplitText
          id="hero-heading"
          tag="h1"
          className="hero-heading"
          text="Útiles, copias y exámenes UNHEVAL en un solo lugar."
          splitType="words"
          mask={true}
          effect="rise"
          from={{ yPercent: 115, opacity: 0 }}
          to={{ yPercent: 0, opacity: 1 }}
          trigger="load"
          delay={60}
          duration={0.68}
          ease="power3.out"
          textAlign="center"
        />

        <p className="hero-description">
          Librería escolar, artículos de oficina y bancos de admisión en tienda.
        </p>

        <div className="hero-actions">
          <Magnet
            padding={80}
            maxOffset={10}
            magnetStrength={4}
            spring={{ stiffness: 180, damping: 16, mass: 1 }}
            wrapperClassName="magnet-wrap"
          >
            <a className="button button-primary" href="#catalogo">
              Explorar catálogo
            </a>
          </Magnet>
          <a className="button button-hero-ghost" href="#servicios">
            Pedir exámenes UNHEVAL
          </a>
        </div>
      </div>
    </section>
  );
}
