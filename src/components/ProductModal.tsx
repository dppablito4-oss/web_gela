import { useEffect, useRef } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!product) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused?.focus();
    };
  }, [product, onClose]);

  if (!product) return null;

  const category = CATEGORY_MAP[product.category];

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar ficha de producto"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="modal-content-grid">
          <div className="modal-media">
            <ProductImage
              src={product.image}
              alt={product.imageAlt}
              fallbackLabel={product.name}
              eager
            />
          </div>

          <div className="modal-details">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <span className="product-category">{category?.label ?? product.category}</span>
              <span className={`badge ${product.inStock ? 'badge-accent' : 'badge-out'}`}>
                {product.inStock ? 'Disponible en tienda' : 'Temporalmente agotado'}
              </span>
            </div>

            <h2 id="product-modal-title" className="modal-title">
              {product.name}
            </h2>

            <div className="modal-price-row">
              <span className="modal-price">{formatPrice(product.price)}</span>
              <span className="product-unit">· {product.unit} · {product.brand}</span>
            </div>

            <p className="modal-description">{product.description}</p>

            <dl className="specs-list">
              {product.specs.map((spec) => (
                <div key={spec.label} className="spec-row">
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>

            <p className="modal-roadmap-note">
              Catálogo informativo de <strong>Copias Gela</strong>. El carrito de compras y los
              pedidos en línea se habilitarán en la siguiente etapa.
            </p>

            <div>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Volver al catálogo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
