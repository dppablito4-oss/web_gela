import type { MouseEvent } from 'react';
import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import { StoreIcon } from './StoreIcon';

interface FloatingActionsProps {
  isCartOpen: boolean;
  hasMobileStickyBar: boolean;
  onWhatsAppAction?: (url: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

export function FloatingActions({
  isCartOpen,
  hasMobileStickyBar,
  onWhatsAppAction,
}: FloatingActionsProps) {
  if (isCartOpen) return null;

  const whatsappUrl = getWhatsAppUrl(
    `Hola ${STORE_CONFIG.name}, quiero consultar sobre útiles, copias o exámenes UNHEVAL.`,
  );

  if (!whatsappUrl) return null;

  return (
    <div
      className={`floating-actions${hasMobileStickyBar ? ' has-mobile-sticky-bar' : ''}`}
      role="group"
      aria-label="Acceso rápido a WhatsApp"
    >
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="floating-whatsapp-btn"
        aria-label="Escribir por WhatsApp a Copias Gela"
        title="Chatear por WhatsApp"
        onClick={(event) => onWhatsAppAction?.(whatsappUrl, event)}
      >
        <StoreIcon name="whatsapp" size={24} />
      </a>
    </div>
  );
}
