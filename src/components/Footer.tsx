import { STORE_CONFIG } from '../config/store';
import { STOREFRONT } from '../data/storefront';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

interface FooterProps {
  onNavigateSection?: (sectionId: string) => void;
}

export function Footer({ onNavigateSection }: FooterProps) {
  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (!onNavigateSection) return;
    event.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <footer className="store-footer">
      <div className="container footer-layout">
        <div className="footer-brand-col">
          <StoreBrand onClick={(e) => handleNavClick(e, 'inicio')} />
          <p className="footer-location">
            <StoreIcon name="pin" size={16} />
            <span>
              {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
            </span>
          </p>
        </div>

        <nav className="footer-nav" aria-label="Enlaces del pie de página">
          <a href="#catalogo" onClick={(e) => handleNavClick(e, 'catalogo')}>
            Catálogo
          </a>
          <a href="#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
            Servicios y UNHEVAL
          </a>
          <a href="#visitanos" onClick={(e) => handleNavClick(e, 'visitanos')}>
            Visítanos
          </a>
        </nav>

        <p className="footer-note">
          Precios y fotografías referenciales sujetos a disponibilidad en mostrador.
        </p>
      </div>
    </footer>
  );
}
