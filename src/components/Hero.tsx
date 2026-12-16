import type { CategoryId } from '../types/product';
import { ProductImage } from './ProductImage';

interface HeroProps {
  onSelectQuickCategory: (category: CategoryId) => void;
}

export function Hero({ onSelectQuickCategory }: HeroProps) {
  return (
    <section id="inicio" className="hero-section" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-card">
          <div>
            <span className="hero-eyebrow">Librería, útiles escolares y artículos de oficina</span>
            <h1 id="hero-heading" className="hero-title">
              Todo para el colegio, la universidad y tu escritorio en un solo lugar.
            </h1>
            <p className="hero-subtitle">
              En <strong>Copias Gela</strong> reunimos cuadernos A4 y A5, escritura, arte,
              papelería y útiles de oficina en distintas marcas. Explora el catálogo de forma
              rápida y encuentra justo lo que necesitas.
            </p>
            <div className="hero-actions">
              <a href="#catalogo" className="btn btn-primary">
                Explorar catálogo
              </a>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onSelectQuickCategory('escolares');
                  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Ver útiles escolares
              </button>
            </div>
            <ul className="hero-highlights">
              <li>
                <span className="hero-dot" aria-hidden="true" />
                Variedad de marcas escolares y de oficina
              </li>
              <li>
                <span className="hero-dot" aria-hidden="true" />
                Fotocopias B/N, color y espiralados en tienda
              </li>
              <li>
                <span className="hero-dot" aria-hidden="true" />
                Exámenes UNHEVAL desde 2020
              </li>
            </ul>
          </div>

          <div className="hero-media">
            <ProductImage
              src="https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=1100&q=80"
              alt="Cuadernos, lápices y artículos de papelería organizados sobre una mesa luminosa"
              fallbackLabel="Catálogo Copias Gela"
              eager
            />
          </div>
        </div>
      </div>
    </section>
  );
}
