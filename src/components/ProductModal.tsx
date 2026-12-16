import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { StoreIcon } from './StoreIcon';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onOpenCart: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onOpenCart,
}: ProductModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAddedFeedback(false);
  }, [product.id]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    if (!dialog.open) {
      dialog.showModal();
    }
    closeRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
      if (trigger instanceof HTMLElement) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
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
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
  };

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-labelledby="product-dialog-title"
      aria-describedby="product-dialog-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={handleKeyDown}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="product-dialog-inner">
        <button
          ref={closeRef}
          type="button"
          className="dialog-close"
          aria-label="Cerrar ficha del producto"
          onClick={onClose}
        >
          <StoreIcon name="close" size={18} />
        </button>

        <div className="dialog-image">
          <ProductImage
            src={product.image}
            alt={product.imageAlt}
            fallbackLabel="Foto no disponible"
            eager
          />
        </div>

        <div className="dialog-info">
          <p className="product-category">{CATEGORY_MAP[product.category].label}</p>
          <h2 id="product-dialog-title">{product.name}</h2>
          <ProductPrice product={product} />
          <p className="dialog-unit">{product.unit}</p>
          <p id="product-dialog-description" className="dialog-description">
            {product.description}
          </p>

          <dl className="product-specs">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="modal-order-controls">
            <div className="qty-stepper" aria-label={`Cantidad de ${product.name}`}>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                disabled={quantity <= 1}
              >
                <StoreIcon name="minus" size={16} />
              </button>
              <span className="qty-value" aria-live="polite">
                {quantity}
              </span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                aria-label="Aumentar cantidad"
              >
                <StoreIcon name="plus" size={16} />
              </button>
            </div>

            <button type="button" className="button button-primary modal-add-btn" onClick={handleAdd}>
              Agregar al pedido · {formatPrice(product.price * quantity)}
            </button>
          </div>

          {addedFeedback && (
            <div className="modal-added-bar" role="status">
              <span>
                Se {quantity === 1 ? 'agregó 1 unidad' : `agregaron ${quantity} unidades`} a tu
                pedido.
              </span>
              <button
                type="button"
                className="button button-quiet"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
              >
                Ver pedido
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
