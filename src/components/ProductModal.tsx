import { useLayoutEffect, useRef } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { StoreIcon } from './StoreIcon';

export function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    closeRef.current?.focus();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
    };
  }, []);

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
      onKeyDown={(event) => {
        if (event.key === 'Tab' && event.target === closeRef.current) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="product-dialog-inner">
        <button ref={closeRef} type="button" className="dialog-close" aria-label="Cerrar ficha" onClick={onClose}>
          <StoreIcon name="close" />
        </button>
        <div className="dialog-image">
          <ProductImage src={product.image} alt={product.imageAlt} fallbackLabel="Foto no disponible" eager />
        </div>
        <div className="dialog-info">
          <p className="product-category">{CATEGORY_MAP[product.category].label}</p>
          <h2 id="product-dialog-title">{product.name}</h2>
          <ProductPrice product={product} />
          <p className="dialog-unit">{product.unit}</p>
          <p id="product-dialog-description">{product.description}</p>
          <dl className="product-specs">
            {product.specs.map((spec) => (
              <div key={spec.label}>
                <dt>{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </dialog>
  );
}
