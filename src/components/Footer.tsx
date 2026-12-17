import { useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { CATEGORIES } from '../data/categories';
import { STOREFRONT } from '../data/storefront';
import type { CategoryId } from '../types/product';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

const NEWSLETTER_KEY = 'copias-gela-newsletter-v1';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onSelectCategory: (category: CategoryId) => void;
  onFilterFavorites: () => void;
  onOpenCart: () => void;
}

export function Footer({
  onNavigateSection,
  onSelectCategory,
  onFilterFavorites,
  onOpenCart,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isError, setIsError] = useState(false);

  const whatsappPhone = STORE_CONFIG.whatsappNumber.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    `Hola ${STORE_CONFIG.name}, quiero consultar sobre sus productos y servicios.`,
  )}`;

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    event.preventDefault();
    onNavigateSection(sectionId);
  };

  const handleNewsletterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
      setIsError(true);
      setFeedback('Ingresa un correo válido (ejemplo: estudiante@correo.com).');
      return;
    }

    try {
      window.localStorage.setItem(
        NEWSLETTER_KEY,
        JSON.stringify({ email: trimmed, savedAt: new Date().toISOString() }),
      );
    } catch {
      // Ignora si el navegador restringe localStorage
    }

    setIsError(false);
    setEmail('');
    setFeedback(`¡Listo! Guardamos ${trimmed} en este navegador para avisos de campaña.`);
  };

  return (
    <footer className="store-footer fat-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand-block">
            <StoreBrand onClick={(e) => handleNavClick(e, 'inicio')} />
            <p className="footer-location">
              <StoreIcon name="pin" size={16} />
              <span>
                {STORE_CONFIG.pickupAddress} · {STOREFRONT.city}
              </span>
            </p>
            <p className="footer-tagline">
              Librería escolar, útiles de oficina, fotocopiado, espiralados y compilados UNHEVAL
              para recoger directo en mostrador.
            </p>

            <div className="footer-socials" aria-label="Redes sociales y enlaces">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="WhatsApp de Copias Gela"
                title="WhatsApp"
              >
                <StoreIcon name="whatsapp" size={18} />
              </a>
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Facebook de Copias Gela"
                title="Facebook"
              >
                <StoreIcon name="facebook" size={18} />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Instagram de Copias Gela"
                title="Instagram"
              >
                <StoreIcon name="instagram" size={18} />
              </a>
              <a
                href="https://www.tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="TikTok de Copias Gela"
                title="TikTok"
              >
                <StoreIcon name="tiktok" size={18} />
              </a>
              <a
                href="https://space.sypablitodp.site"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-social-btn"
                aria-label="Sitio web personal de dev pablitodp"
                title="space.sypablitodp.site"
              >
                <StoreIcon name="globe" size={18} />
              </a>
            </div>
          </div>

          <div className="footer-newsletter-box">
            <h3>Novedades escolares y UNHEVAL</h3>
            <p>
              Déjanos tu correo para enterarte cuando lleguen nuevos compilados de admisión o listas
              escolares.
            </p>
            <form className="footer-newsletter-form" onSubmit={handleNewsletterSubmit} noValidate>
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Correo electrónico
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                className="field-input footer-newsletter-input"
                placeholder="tu@correo.com"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
              />
              <button type="submit" className="button button-primary footer-newsletter-btn">
                Suscribirme
              </button>
            </form>
            {feedback && (
              <p
                className={`footer-newsletter-msg${isError ? ' is-error' : ''}`}
                role={isError ? 'alert' : 'status'}
              >
                {feedback}
              </p>
            )}
          </div>
        </div>

        {/* 4 columnas de enlaces */}
        <div className="footer-columns">
          <div className="footer-col">
            <h4>Catálogo</h4>
            <ul>
              {CATEGORIES.slice(0, 4).map((category) => (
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
            <h4>Servicios</h4>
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
                  Exámenes UNHEVAL 2020–2026
                </a>
              </li>
              <li>
                <a href="#escaparate" onClick={(e) => handleNavClick(e, 'escaparate')}>
                  Escaparate destacado
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Tu pedido</h4>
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
            <h4>Copias Gela</h4>
            <ul>
              <li>
                <a href="#destacados" onClick={(e) => handleNavClick(e, 'destacados')}>
                  Selección del mostrador
                </a>
              </li>
              <li>
                <a href="#catalogo" onClick={(e) => handleNavClick(e, 'catalogo')}>
                  Todo el catálogo
                </a>
              </li>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                  Atención por WhatsApp
                </a>
              </li>
              <li>
                <span className="footer-static-item">{STORE_CONFIG.pickupAddress}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-legal">
          <p>
            © {new Date().getFullYear()} {STOREFRONT.name} · {STOREFRONT.city}. Precios y
            fotografías referenciales sujetos a stock en mostrador.
          </p>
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
