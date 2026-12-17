import type { MouseEvent } from 'react';
import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import { STOREFRONT } from '../data/storefront';
import { Reveal } from './Reveal';
import { StoreIcon } from './StoreIcon';

interface VisitSectionProps {
  cartCount: number;
  onOpenCart: () => void;
  onWhatsAppAction?: (url: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

export function VisitSection({ cartCount, onOpenCart, onWhatsAppAction }: VisitSectionProps) {
  const generalWhatsAppUrl = getWhatsAppUrl(
    `Hola ${STORE_CONFIG.name}, quiero consultar disponibilidad de productos y servicios en mostrador.`,
  );

  return (
    <section id="visitanos" className="visit-section" aria-labelledby="visit-heading">
      <div className="container visit-grid">
        <Reveal className="visit-steps-panel">
          <h2 id="visit-heading">Recoge tu pedido en tienda</h2>
          <p className="visit-address">
            <StoreIcon name="pin" size={18} />
            <span>
              {STORE_CONFIG.pickupAddress}, {STOREFRONT.city}
            </span>
          </p>

          <ol className="visit-steps">
            <li>
              <div>
                <strong>Arma tu lista</strong>
                <p>
                  Elige útiles escolares, papelería o compilados de exámenes UNHEVAL desde el
                  catálogo.
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Revisa tu boleta</strong>
                <p>
                  {generalWhatsAppUrl
                    ? 'Envía tu boleta formateada por WhatsApp y espera la confirmación de la tienda.'
                    : 'Guarda tu boleta y consulta la disponibilidad en mostrador.'}
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Recoge en mostrador</strong>
                <p>
                  Pasa por nuestro local con tu código de pedido. {STORE_CONFIG.pickupNote}
                </p>
              </div>
            </li>
          </ol>
        </Reveal>

        <Reveal className="visit-payments-panel" index={1}>
          <div className="visit-payments-head">
            <StoreIcon name="pin" size={20} />
            <h3>Atención directa en mostrador</h3>
          </div>
          <p className="visit-payments-note">
            Prepara tu lista de útiles o consulta por un compilado específico.
          </p>

          <div className="visit-hours-card">
            <div className="visit-hours-head">
              <StoreIcon name="clock" size={16} />
              <strong>Horario de atención</strong>
            </div>
            <dl className="visit-hours-list">
              {STORE_CONFIG.hours.map((row) => (
                <div key={row.days} className="visit-hours-row">
                  <dt>{row.days}</dt>
                  <dd>{row.time}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="visit-actions">
            <button type="button" className="button button-primary" onClick={onOpenCart}>
              {cartCount > 0 ? `Abrir mi pedido (${cartCount})` : 'Abrir mi pedido'}
            </button>
            {generalWhatsAppUrl && (
              <a
                className="button button-ghost"
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => onWhatsAppAction?.(generalWhatsAppUrl, event)}
              >
                <StoreIcon name="whatsapp" size={18} brand />
                <span>Consultar por WhatsApp</span>
              </a>
            )}
            <a
              className="button button-ghost"
              href={STORE_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <StoreIcon name="pin" size={18} />
              <span>Cómo llegar (Google Maps)</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
