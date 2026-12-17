import { StoreIcon } from './StoreIcon';

interface MobileStickyCtaBarProps {
  visible: boolean;
  cartCount: number;
  onExploreCatalog: () => void;
  onOpenCart: () => void;
}

export function MobileStickyCtaBar({
  visible,
  cartCount,
  onExploreCatalog,
  onOpenCart,
}: MobileStickyCtaBarProps) {
  if (!visible) return null;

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
  );
}
