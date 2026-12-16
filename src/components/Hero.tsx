import { STORE_CONFIG } from '../config/store';
import { STOREFRONT } from '../data/storefront';
import { StoreIcon } from './StoreIcon';

export function Hero() {
  return (
    <section className="store-hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <p className="hero-location">
          <StoreIcon name="pin" size={17} />
          <span>
            {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
          </span>
        </p>
        <h1 id="hero-heading">Útiles, copias y exámenes UNHEVAL en un solo lugar.</h1>
        <p className="hero-description">
          Arma tu pedido de librería o bancos de admisión y recógelo en mostrador. Pagas con Yape,
          Plin o efectivo.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#catalogo">
            Explorar catálogo
          </a>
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
