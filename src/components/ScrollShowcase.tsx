import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ThemeMode } from '../hooks/useTheme';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { StoreIcon } from './StoreIcon';

gsap.registerPlugin(ScrollTrigger);

interface ScrollShowcaseProps {
  product: Product;
  theme: ThemeMode;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const SHOWCASE_STAGES = [
  {
    step: '01 · Tapa resistente',
    title: 'Diseño listo para mochila diaria',
    detail: 'Cubierta firme que protege apuntes durante todo el ciclo universitario y escolar.',
  },
  {
    step: '02 · Cuadrícula nítida 5 mm',
    title: 'Trazos limpios sin traspasar tinta',
    detail: 'Disponible en A4 de 100 y 150 hojas o formato compacto A5 para llevar ligero.',
  },
  {
    step: '03 · Doble espiral metálico',
    title: 'Apertura total de 360° en carpeta',
    detail: 'Respaldo sólido en clase o laboratorio con precio especial de campaña.',
  },
] as const;

export function ScrollShowcase({
  product,
  theme,
  onSelectProduct,
  onAddToCart,
}: ScrollShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const card = cardRef.current;
    if (!section || !card) return;

    const bgPalette =
      theme === 'dark'
        ? ['#0b0b0c', '#210f15', '#0e1d21']
        : ['#f7f8f6', '#fae8eb', '#e5f0ee'];

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.set(section, { backgroundColor: bgPalette[0] });
      gsap.set(card, { rotation: -10, rotateY: -12, scale: 0.94 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=115%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const idx = Math.min(2, Math.floor(self.progress * 3));
            setActiveStage(idx);
          },
        },
      });

      tl.to(
        card,
        {
          rotation: 0,
          rotateY: 2,
          scale: 1.03,
          ease: 'none',
          duration: 0.5,
        },
        0,
      )
        .to(
          section,
          {
            backgroundColor: bgPalette[1],
            ease: 'none',
            duration: 0.5,
          },
          0,
        )
        .to(
          card,
          {
            rotation: 12,
            rotateY: 14,
            scale: 1,
            ease: 'none',
            duration: 0.5,
          },
          0.5,
        )
        .to(
          section,
          {
            backgroundColor: bgPalette[2],
            ease: 'none',
            duration: 0.5,
          },
          0.5,
        );
    });

    return () => {
      mm.revert();
    };
  }, [theme]);

  return (
    <div id="escaparate" className="scroll-showcase-shell">
      <section
        ref={sectionRef}
        className="scroll-showcase"
        aria-labelledby="showcase-heading"
      >
        <div className="container showcase-grid">
          <div className="showcase-copy">
            <span className="showcase-kicker">Escaparate interactivo · Baja para girar</span>
            <h2 id="showcase-heading">{product.name}</h2>
            <p className="showcase-lead">{product.description}</p>

            <ol className="showcase-stages">
              {SHOWCASE_STAGES.map((item, idx) => (
                <li
                  key={item.step}
                  className={`showcase-stage${activeStage === idx ? ' is-active' : ''}`}
                >
                  <span className="showcase-stage-tag">{item.step}</span>
                  <strong>{item.title}</strong>
                  <p>{item.detail}</p>
                </li>
              ))}
            </ol>

            <div className="showcase-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={() => onAddToCart(product)}
                disabled={!product.inStock}
              >
                <StoreIcon name="plus" size={17} />
                <span>Agregar al pedido · {formatPrice(product.price)}</span>
              </button>
              <button
                type="button"
                className="button button-ghost"
                data-product-trigger={product.id}
                onClick={() => onSelectProduct(product)}
              >
                <span>Ver detalle completo</span>
                <StoreIcon name="arrow" size={16} />
              </button>
            </div>
          </div>

          <div className="showcase-visual" aria-hidden="true">
            <div className="showcase-pedestal">
              <div ref={cardRef} className="showcase-product-frame">
                <img
                  src={product.image}
                  alt=""
                  className="showcase-product-img"
                  width={360}
                  height={360}
                  loading="lazy"
                  decoding="async"
                />
                <div className="showcase-floating-price">
                  <span>{product.unit}</span>
                  <strong>{formatPrice(product.price)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
