import { useEffect, useRef, useState } from 'react';
import { STOREFRONT } from '../data/storefront';
import type { ThemeMode } from '../hooks/useTheme';
import { HeroShaderBackdrop, LiquidMetalCtaFrame, supportsAcceleratedWebGL } from './PaperShaders';
import Magnet from './reactbits/Magnet';
import SplitText from './reactbits/SplitText';
import { StoreIcon } from './StoreIcon';

interface HeroProps {
  theme: ThemeMode;
  onHeroVisibilityChange?: (isVisible: boolean) => void;
}

export function Hero({ onHeroVisibilityChange }: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [canAnimateShaders, setCanAnimateShaders] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setCanAnimateShaders(!mq.matches && supportsAcceleratedWebGL());
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const section = heroRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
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
          alt="Cuaderno espiral naranja, hojas cuadriculadas, lápices de colores, regla de madera y clips sobre escritorio oscuro en Copias Gela"
          width={1200}
          height={800}
          loading="eager"
          fetchPriority="high"
        />
      </div>

      <HeroShaderBackdrop enabled={canAnimateShaders && isVisible} />

      <div className="hero-scrim" aria-hidden="true" />

      <div className="hero-content">
        <p className="hero-location">
          <StoreIcon name="pin" size={17} brand />
          <span>Frente a la UNHEVAL · {STOREFRONT.city}</span>
        </p>

        <SplitText
          id="hero-heading"
          tag="h1"
          className="hero-heading"
          text="Útiles, copias y exámenes UNHEVAL en Huánuco"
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
          Explora el catálogo, arma tu lista y consulta disponibilidad para recoger en tienda.
        </p>

        <div className="hero-actions">
          <Magnet
            padding={80}
            maxOffset={10}
            magnetStrength={4}
            spring={{ stiffness: 180, damping: 16, mass: 1 }}
            wrapperClassName="magnet-wrap"
          >
            <LiquidMetalCtaFrame enabled={canAnimateShaders && isVisible}>
              <a className="button button-primary hero-primary-btn" href="#catalogo">
                Explorar catálogo
              </a>
            </LiquidMetalCtaFrame>
          </Magnet>

          <a className="button button-ghost hero-secondary-btn" href="#servicios">
            <span>Pedir exámenes UNHEVAL</span>
            <StoreIcon name="arrow" size={17} brand />
          </a>
        </div>
      </div>
    </section>
  );
}
