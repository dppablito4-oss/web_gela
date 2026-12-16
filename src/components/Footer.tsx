import { STORE_CONFIG } from '../config/store';
import { STOREFRONT } from '../data/storefront';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

export function Footer() {
  return (
    <footer className="store-footer">
      <div className="container footer-layout">
        <div className="footer-brand-col">
          <StoreBrand />
          <p className="footer-location">
            <StoreIcon name="pin" size={16} />
            <span>
              {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
            </span>
          </p>
        </div>

        <nav className="footer-nav" aria-label="Enlaces del pie de página">
          <a href="#catalogo">Catálogo</a>
          <a href="#servicios">Servicios y UNHEVAL</a>
          <a href="#visitanos">Visítanos</a>
        </nav>

        <p className="footer-note">
          Precios y fotografías referenciales sujetos a disponibilidad en mostrador.
        </p>
      </div>
    </footer>
  );
}
