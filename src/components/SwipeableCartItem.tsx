import { useEffect, useRef, useState } from 'react';
import type { CartItem } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { formatItemVariantSummary } from '../utils/ticketSvg';
import { StoreIcon } from './StoreIcon';

interface SwipeableCartItemProps {
  item: CartItem;
  isOutOfStock?: boolean;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onArchiveItem: (key: string) => void;
  onRemoveItem: (key: string) => void;
}

const ACTION_RAIL_WIDTH = 152;
const SNAP_THRESHOLD = 52;

export function SwipeableCartItem({
  item,
  isOutOfStock = false,
  onUpdateQuantity,
  onArchiveItem,
  onRemoveItem,
}: SwipeableCartItemProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const baseOffsetRef = useRef(0);
  const axisLockedRef = useRef<'x' | 'y' | null>(null);

  useEffect(() => {
    setThumbFailed(false);
  }, [item.image]);

  const variantSummary = formatItemVariantSummary(item);
  const isRevealed = offsetX <= -SNAP_THRESHOLD;
  const isUnhevalItem = item.productId.startsWith('unheval-');

  const beginSwipe = (clientX: number, clientY: number) => {
    startXRef.current = clientX;
    startYRef.current = clientY;
    baseOffsetRef.current = offsetX;
    axisLockedRef.current = null;
  };

  const moveSwipe = (clientX: number, clientY: number) => {
    if (startXRef.current === null || startYRef.current === null) return;
    const dx = clientX - startXRef.current;
    const dy = clientY - startYRef.current;

    if (axisLockedRef.current === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      axisLockedRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (axisLockedRef.current === 'x') {
        setIsDragging(true);
      }
    }

    if (axisLockedRef.current !== 'x') return;

    const next = Math.max(-ACTION_RAIL_WIDTH, Math.min(0, baseOffsetRef.current + dx));
    setOffsetX(next);
  };

  const finishSwipe = () => {
    if (axisLockedRef.current === 'x') {
      setOffsetX((current) => (current <= -SNAP_THRESHOLD ? -ACTION_RAIL_WIDTH : 0));
    }
    startXRef.current = null;
    startYRef.current = null;
    axisLockedRef.current = null;
    setIsDragging(false);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    if ((event.target as HTMLElement).closest('button, a, input')) return;
    beginSwipe(event.clientX, event.clientY);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || startXRef.current === null) return;
    moveSwipe(event.clientX, event.clientY);
    if (axisLockedRef.current === 'x' && !event.currentTarget.hasPointerCapture(event.pointerId)) {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Algunos navegadores sintetizados omiten pointerCapture
      }
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    finishSwipe();
  };

  return (
    <li className={`swipe-item${isRevealed ? ' is-revealed' : ''}`}>
      {/* Tarjeta frontal deslizable primero en el DOM para un Tab order natural */}
      <div
        className={`swipe-item-surface${isDragging ? ' is-dragging' : ''}`}
        style={{ transform: `translateX(${offsetX}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={finishSwipe}
      >
        <div className="cart-item-thumb-wrap" aria-hidden="true">
          {item.image && !thumbFailed ? (
            <img
              src={item.image}
              alt=""
              draggable={false}
              className="cart-item-thumb"
              width={56}
              height={68}
              loading="lazy"
              decoding="async"
              onError={() => setThumbFailed(true)}
            />
          ) : isUnhevalItem ? (
            <span className="cart-item-thumb-fallback">UNHEVAL</span>
          ) : (
            <span className="cart-item-thumb-fallback">
              <StoreIcon name="package" size={20} />
            </span>
          )}
        </div>

        <div className="cart-item-content">
          <div className="cart-item-head">
            <div className="cart-item-title-block">
              <div className="cart-item-title">{item.name}</div>
              {variantSummary && (
                <div className="cart-item-variant">
                  {item.selectedColor && (
                    <span
                      className="inline-swatch"
                      style={{ backgroundColor: item.selectedColor.hex }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{variantSummary}</span>
                </div>
              )}
            </div>
            <div className="cart-item-head-actions">
              <button
                type="button"
                className="swipe-reveal-toggle"
                aria-expanded={isRevealed}
                aria-label={
                  isRevealed
                    ? `Ocultar acciones de ${item.name}`
                    : `Archivar ${item.name}`
                }
                title="Archivar"
                onClick={() =>
                  setOffsetX((prev) => (prev <= -SNAP_THRESHOLD ? 0 : -ACTION_RAIL_WIDTH))
                }
              >
                <StoreIcon name="moreHorizontal" size={16} />
              </button>
              <button
                type="button"
                className="cart-item-remove-btn"
                onClick={() => onRemoveItem(item.key)}
                aria-label={`Eliminar ${item.name}`}
                title="Quitar del carrito"
              >
                <StoreIcon name="close" size={15} />
              </button>
            </div>
          </div>

          {isOutOfStock && (
            <p className="cart-item-soldout-note" role="note">
              Agotado temporalmente en tienda
            </p>
          )}

          <div className="cart-item-bottom">
            <div
              className="qty-stepper qty-stepper-compact"
              role="group"
              aria-label={`Cantidad de ${item.name}`}
            >
              <button
                type="button"
                className="qty-btn"
                onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                aria-label={
                  item.quantity === 1
                    ? `Quitar ${item.name} del pedido`
                    : `Disminuir cantidad de ${item.name}`
                }
              >
                <StoreIcon name="minus" size={14} />
              </button>
              <span className="qty-value">{item.quantity}</span>
              <button
                type="button"
                className="qty-btn"
                disabled={item.quantity >= 99}
                onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                aria-label={`Aumentar cantidad de ${item.name}`}
              >
                <StoreIcon name="plus" size={14} />
              </button>
            </div>

            <div className="cart-item-price">
              <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
              {item.quantity > 1 && <small>{formatPrice(item.unitPrice)} c/u</small>}
            </div>
          </div>
        </div>
      </div>

      {/* Botones traseros revelados al deslizar a la izquierda */}
      <div className="swipe-actions-rail" aria-hidden={!isRevealed}>
        <button
          type="button"
          className="swipe-action-btn swipe-action-archive"
          tabIndex={isRevealed ? 0 : -1}
          onClick={() => onArchiveItem(item.key)}
          aria-label={`Archivar ${item.name}`}
        >
          <StoreIcon name="archive" size={16} />
          <span>Archivar</span>
        </button>

        <button
          type="button"
          className="swipe-action-btn swipe-action-delete"
          tabIndex={isRevealed ? 0 : -1}
          onClick={() => onRemoveItem(item.key)}
          aria-label={`Eliminar ${item.name}`}
        >
          <StoreIcon name="trash" size={16} />
          <span>Eliminar</span>
        </button>
      </div>
    </li>
  );
}
