import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import { StoreIcon } from './StoreIcon';

interface FloatingActionsProps {
  cartCount: number;
  isCartOpen: boolean;
  hasMobileStickyBar: boolean;
  onOpenCart: () => void;
}

export function FloatingActions({
  cartCount,
  isCartOpen,
  hasMobileStickyBar,
  onOpenCart,
}: FloatingActionsProps) {
  if (isCartOpen) return null;

  const whatsappUrl = getWhatsAppUrl(
    `Hola ${STORE_CONFIG.name}, quiero consultar sobre útiles, copias o exámenes UNHEVAL.`,
  );

  return (
    <div
      className={`floating-actions${hasMobileStickyBar ? ' has-mobile-sticky-bar' : ''}`}
      aria-label="Accesos rápidos"
    >
      <button
        type="button"
        className="floating-cart-btn"
        onClick={onOpenCart}
        aria-label={`Abrir carrito (${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'})`}
        title="Ver mi pedido"
      >
        <StoreIcon name="cart" size={22} />
        <span className={`floating-cart-badge${cartCount > 0 ? ' is-active' : ''}`}>
          {cartCount}
        </span>
      </button>

      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-whatsapp-btn"
          aria-label="Escribir por WhatsApp a Copias Gela"
          title="Chatear por WhatsApp"
        >
          <StoreIcon name="whatsapp" size={24} />
        </a>
      )}
    </div>
  );
}
