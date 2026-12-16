import { PAYMENT_METHODS, STORE_CONFIG } from '../config/store';
import { STOREFRONT } from '../data/storefront';
import { StoreIcon } from './StoreIcon';

interface VisitSectionProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function VisitSection({ cartCount, onOpenCart }: VisitSectionProps) {
  const whatsappPhone = STORE_CONFIG.whatsappNumber.replace(/\D/g, '');
  const generalWhatsAppUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
    `Hola ${STORE_CONFIG.name}, quiero consultar disponibilidad de productos y servicios en mostrador.`,
  )}`;

  return (
    <section id="visitanos" className="visit-section" aria-labelledby="visit-heading">
      <div className="container visit-grid">
        <div className="visit-steps-panel">
          <h2 id="visit-heading">Cómo recoger y pagar tu pedido</h2>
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
                  Agrega útiles escolares, artículos de oficina o compilados de exámenes UNHEVAL
                  desde el catálogo.
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Genera tu ticket visual</strong>
                <p>
                  Revisa tu resumen en el pedido, escribe tu nombre y envíalo por WhatsApp para
                  confirmar stock en mostrador.
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Recoge en tienda</strong>
                <p>
                  Pasa directamente frente a la UNHEVAL. {STORE_CONFIG.pickupNote}
                </p>
              </div>
            </li>
          </ol>
        </div>

        <div className="visit-payments-panel">
          <div className="visit-payments-head">
            <StoreIcon name="creditCard" size={20} />
            <h3>Medios de pago aceptados</h3>
          </div>
          <p className="visit-payments-note">{STORE_CONFIG.paymentRestrictionNote}</p>

          <ul className="payment-methods-list">
            {PAYMENT_METHODS.map((method) => (
              <li key={method.id} className="payment-method-card">
                <strong>{method.label}</strong>
                <span>{method.hint}</span>
              </li>
            ))}
          </ul>

          <div className="visit-actions">
            <button type="button" className="button button-primary" onClick={onOpenCart}>
              {cartCount > 0 ? `Abrir mi pedido (${cartCount})` : 'Abrir mi pedido'}
            </button>
            <a
              className="button button-outline"
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <StoreIcon name="whatsapp" size={18} />
              <span>Consultar por WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
