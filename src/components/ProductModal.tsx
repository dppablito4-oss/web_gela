import { useEffect, useRef, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { CartItem, ColorVariant, Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [selectedColor, setSelectedColor] = useState<ColorVariant | undefined>(undefined);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;

    setSelectedColor(product.colorVariants?.[0]);
    setSelectedOption(product.optionVariants?.[0]?.label ?? '');
    setQuantity(1);
    setAddedFeedback(false);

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

  const handleAdd = () => {
    const keyParts = [
      product.id,
      selectedOption || 'default-opt',
      selectedColor?.id || 'default-color',
    ];

    onAddToCart({
      key: keyParts.join('::'),
      productId: product.id,
      name: product.name,
      categoryLabel: category?.label ?? product.category,
      unitPrice: product.price,
      unit: product.unit,
      quantity,
      image: product.image,
      selectedColor,
      selectedOption: selectedOption || undefined,
    });

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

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
              <span className="product-unit">
                · {product.unit} · {product.brand}
              </span>
            </div>

            <p className="modal-description">{product.description}</p>

            {(product.optionVariants?.length ?? 0) > 0 && (
              <div className="variant-block">
                <span className="filter-label">
                  {product.optionLabel || 'Opción'}: <strong>{selectedOption}</strong>
                </span>
                <div className="variant-pill-row" role="group" aria-label={product.optionLabel || 'Opciones'}>
                  {product.optionVariants?.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`color-chip-btn ${selectedOption === opt.label ? 'is-active' : ''}`}
                      onClick={() => setSelectedOption(opt.label)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(product.colorVariants?.length ?? 0) > 0 && (
              <div className="variant-block">
                <span className="filter-label">
                  Color: <strong>{selectedColor?.name ?? 'Seleccionar'}</strong>
                </span>
                <div className="variant-pill-row" role="group" aria-label="Seleccionar color">
                  {product.colorVariants?.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      className={`color-chip-btn ${selectedColor?.id === color.id ? 'is-active' : ''}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      <span
                        className="inline-swatch"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <dl className="specs-list">
              {product.specs.map((spec) => (
                <div key={spec.label} className="spec-row">
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="modal-purchase-bar">
              <div className="qty-stepper" aria-label="Cantidad">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                >
                  −
                </button>
                <span className="qty-value">{quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!product.inStock}
                onClick={handleAdd}
                style={{ flex: 1 }}
              >
                {addedFeedback
                  ? '¡Agregado al pedido!'
                  : product.inStock
                    ? `Agregar al pedido · ${formatPrice(product.price * quantity)}`
                    : 'Sin stock por ahora'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
