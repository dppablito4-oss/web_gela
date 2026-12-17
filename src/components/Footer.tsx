import type { MouseEvent } from 'react';
import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import { CATEGORIES } from '../data/categories';
import type { LegalDocId } from '../data/legalDocuments';
import { UNHEVAL_EXAM_YEARS } from '../data/services';
import { STOREFRONT } from '../data/storefront';
import type { ThemeMode } from '../hooks/useTheme';
import type { CategoryId } from '../types/product';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

const EXAM_MIN_YEAR = Math.min(...UNHEVAL_EXAM_YEARS);
const EXAM_MAX_YEAR = Math.max(...UNHEVAL_EXAM_YEARS);

interface FooterProps {
  theme: ThemeMode;
  hasFeaturedProducts: boolean;
  adminHref?: string;
  onNavigateSection: (sectionId: string) => void;
  onSelectCategory: (category: CategoryId) => void;
  onFilterFavorites: () => void;
  onOpenCart: () => void;
  onOpenLegalDoc: (doc: LegalDocId) => void;
  onWhatsAppAction?: (url: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

export function Footer({
  theme,
  hasFeaturedProducts,
  adminHref,
  onNavigateSection,
  onSelectCategory,
  onFilterFavorites,
  onOpenCart,
  onOpenLegalDoc,
  onWhatsAppAction,
}: FooterProps) {
  const whatsappUrl = getWhatsAppUrl(
    `Hola ${STORE_CONFIG.name}, quiero consultar sobre sus productos y servicios.`,
  );

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <footer className="store-footer fat-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand-block">
            <StoreBrand
              tone={theme === 'dark' ? 'light' : 'dark'}
              onClick={(e) => handleNavClick(e, 'inicio')}
            />
            <p className="footer-location">
              <StoreIcon name="pin" size={16} />
              <span>
                {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
              </span>
            </p>
            <p className="footer-hours">
              <StoreIcon name="clock" size={16} />
              <span>{STORE_CONFIG.hoursSummary}</span>
            </p>
            <p className="footer-tagline">
              Librería escolar, útiles de oficina, fotocopiado, espiralados y compilados UNHEVAL
              para recoger directo en mostrador.
            </p>
          </div>
        </div>

        <h2 className="sr-only">Mapa del sitio</h2>
        <div className="footer-columns">
          <div className="footer-col">
            <h3>Catálogo</h3>
            <ul>
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <a
                    href="#catalogo"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCategory(category.id);
                    }}
                  >
                    {category.shortLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Servicios</h3>
            <ul>
              <li>
                <a href="#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
                  Fotocopias B/N y color
                </a>
              </li>
              <li>
                <a href="#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
                  Espiralados y anillados
                </a>
              </li>
              <li>
                <a href="#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
                  Exámenes UNHEVAL {EXAM_MIN_YEAR}–{EXAM_MAX_YEAR}
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Tu pedido</h3>
            <ul>
              <li>
                <button type="button" className="footer-link-btn" onClick={onOpenCart}>
                  Abrir mi pedido
                </button>
              </li>
              <li>
                <button type="button" className="footer-link-btn" onClick={onFilterFavorites}>
                  Productos guardados
                </button>
              </li>
              <li>
                <a href="#faq" onClick={(e) => handleNavClick(e, 'faq')}>
                  Preguntas frecuentes
                </a>
              </li>
              <li>
                <a href="#visitanos" onClick={(e) => handleNavClick(e, 'visitanos')}>
                  Recojo en mostrador
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Copias Gela</h3>
            <ul>
              {hasFeaturedProducts && (
                <li>
                  <a href="#destacados" onClick={(e) => handleNavClick(e, 'destacados')}>
                    Selección del mostrador
                  </a>
                </li>
              )}
              <li>
                <a href="#catalogo" onClick={(e) => handleNavClick(e, 'catalogo')}>
                  Todo el catálogo
                </a>
              </li>
              {whatsappUrl && (
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(event) => onWhatsAppAction?.(whatsappUrl, event)}
                  >
                    Atención por WhatsApp
                  </a>
                </li>
              )}
              <li>
                <a
                  href={STORE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Cómo llegar (Google Maps)
                </a>
              </li>
              <li>
                <span className="footer-static-item">{STORE_CONFIG.pickupAddress}</span>
              </li>
              {adminHref && <li><a href={adminHref}>Administración</a></li>}
            </ul>
          </div>
        </div>

        <div className="footer-legal">
          <p>
            © {new Date().getFullYear()} {STOREFRONT.name} · {STOREFRONT.city}. Precios y
            fotografías referenciales sujetos a stock en mostrador.
          </p>
          <ul className="footer-legal-links" aria-label="Información legal">
            <li>
              <a
                href="#terminos"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenLegalDoc('terminos');
                }}
              >
                Términos y Condiciones
              </a>
            </li>
            <li>
              <a
                href="#privacidad"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenLegalDoc('privacidad');
                }}
              >
                Política de Privacidad
              </a>
            </li>
            <li>
              <a
                href="#cookies"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenLegalDoc('cookies');
                }}
              >
                Política de Cookies
              </a>
            </li>
          </ul>
          <p className="footer-dev-credit">
            Dev{' '}
            <a
              href="https://space.sypablitodp.site"
              target="_blank"
              rel="noopener noreferrer"
            >
              pablitodp · space.sypablitodp.site
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
