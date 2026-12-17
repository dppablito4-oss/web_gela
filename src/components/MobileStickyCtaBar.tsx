import type { MouseEvent } from 'react';
import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import { StoreIcon } from './StoreIcon';

interface MobileStickyCtaBarProps {
  visible: boolean;
  cartCount: number;
  onExploreCatalog: () => void;
  onOpenCart: () => void;
  onWhatsAppAction?: (url: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

export function MobileStickyCtaBar({
  visible,
  cartCount,
  onExploreCatalog,
  onOpenCart,
  onWhatsAppAction,
}: MobileStickyCtaBarProps) {
  if (!visible) return null;

  const whatsappUrl = getWhatsAppUrl(
    `Hola ${STORE_CONFIG.name}, quiero consultar disponibilidad de útiles o exámenes UNHEVAL.`,
  );

  return (
    <div
      className="mobile-home-sticky-cta"
      role="region"
      aria-label="Acceso rápido de pedido en Copias Gela"
    >
      <div className="mobile-home-sticky-copy">
        <strong>
          {cartCount > 0 ? `Tu pedido (${cartCount})` : 'Útiles y exámenes UNHEVAL'}
        </strong>
        <span>Recojo en mostrador frente a la UNHEVAL</span>
      </div>

      <div className="mobile-home-sticky-actions">
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button mobile-home-sticky-wa"
            aria-label={`Consultar por WhatsApp a ${STORE_CONFIG.name}`}
            onClick={(event) => onWhatsAppAction?.(whatsappUrl, event)}
          >
            <StoreIcon name="whatsapp" size={18} />
            <span className="sr-only">WhatsApp</span>
          </a>
        )}

        {cartCount > 0 ? (
          <button
            type="button"
            className="button button-primary mobile-home-sticky-btn"
            onClick={onOpenCart}
          >
            <StoreIcon name="cart" size={17} />
            <span>Ver pedido</span>
          </button>
        ) : (
          <button
            type="button"
            className="button button-primary mobile-home-sticky-btn"
            onClick={onExploreCatalog}
          >
            <span>Ver catálogo</span>
            <StoreIcon name="arrow" size={17} />
          </button>
        )}
      </div>
    </div>
  );
}
