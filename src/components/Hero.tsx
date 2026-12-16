import { STOREFRONT } from '../data/storefront';
import { StoreIcon } from './StoreIcon';

export function Hero() {
  return (
    <section className="store-hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <p className="hero-location"><StoreIcon name="pin" size={17} />{STOREFRONT.city}</p>
        <h1 id="hero-heading">Todo empieza en papel.</h1>
        <p className="hero-description">Útiles escolares, papelería y artículos de oficina para estudiar, crear y trabajar.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#catalogo">
            Explorar catálogo <StoreIcon name="arrow" size={18} />
          </a>
          <a className="button button-hero-outline" href="#mas-vendidos">Ver más vendidos</a>
        </div>
      </div>
      <div className="hero-media">
        <img
          className="hero-image"
          src={`${import.meta.env.BASE_URL}images/portada-papeleria.webp`}
          alt=""
          width={1200}
          height={800}
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
