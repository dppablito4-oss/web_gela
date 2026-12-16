import { useEffect, useState } from 'react';
import { STORE_CONFIG } from '../config/store';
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

  const gridLineColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : '#d2dcda';
  const gridHoverColor = theme === 'dark' ? '#d92b43' : '#a82032';
  const gridHoverFill =
    theme === 'dark' ? 'rgba(217, 43, 67, 0.14)' : 'rgba(168, 32, 50, 0.07)';

  return (
    <section className="store-hero" aria-labelledby="hero-heading">
      <div className="hero-bg-layer" aria-hidden="true">
        <ShapeGrid
          shape="square"
          cellSize={44}
          lineWidth={1}
          direction="diagonal"
          speed={0.22}
          lineColor={gridLineColor}
          hoverColor={gridHoverColor}
          hoverFillColor={gridHoverFill}
          fillOpacity={0.35}
          opacity={theme === 'dark' ? 0.5 : 0.65}
          fade={0.35}
          backgroundColor="transparent"
          paused={prefersReducedMotion}
        />
      </div>

      <div className="hero-content">
        <p className="hero-location">
          <StoreIcon name="pin" size={17} />
          <span>
            {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
          </span>
        </p>

        <SplitText
          id="hero-heading"
          tag="h1"
          className="hero-heading"
          text="Útiles, copias y exámenes UNHEVAL en un solo lugar."
          splitType="words, chars"
          effect="rise"
          trigger="load"
          delay={22}
          duration={0.62}
          textAlign="left"
        />

        <p className="hero-description">
          Arma tu pedido de librería o bancos de admisión y recógelo en mostrador. Pagas con Yape,
          Plin o efectivo.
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
          <a className="button button-outline" href="#servicios">
            Pedir exámenes UNHEVAL
          </a>
        </div>

        <ul className="hero-facts" aria-label="Condiciones del servicio">
          <li>Recojo en mostrador</li>
          <li>Yape, Plin y efectivo</li>
          <li>Exámenes UNHEVAL 2020–2026</li>
        </ul>
      </div>

      <div className="hero-media">
        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}images/portada-papeleria.webp`}
          alt="Cuaderno espiral naranja, hojas cuadriculadas, lápices de colores, regla de madera y clips sobre escritorio oscuro en Copias Gela"
          width={1200}
          height={800}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
