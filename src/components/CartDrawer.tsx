import { useEffect, useMemo, useRef, useState } from 'react';
import { PAYMENT_METHODS, STORE_CONFIG, type PaymentMethodId } from '../config/store';
import type { CartItem } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import {
  buildWhatsAppOrderUrl,
  createOrderCode,
  downloadSvgFile,
  downloadTicketAsPng,
  generateOrderTicketSvg,
  getCartTotal,
} from '../utils/ticketSvg';
import { EmptyState } from './EmptyState';
import Magnet from './reactbits/Magnet';
import { StoreIcon } from './StoreIcon';
import { SwipeableCartItem } from './SwipeableCartItem';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  archivedItems: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onArchiveItem: (key: string) => void;
  onRestoreArchivedItem: (key: string) => void;
  onRemoveArchivedItem: (key: string) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 50;
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function CartDrawer({
  isOpen,
  items,
  archivedItems,
  onClose,
  onUpdateQuantity,
  onArchiveItem,
  onRestoreArchivedItem,
  onRemoveArchivedItem,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('yape');
  const [notes, setNotes] = useState('');
  const [orderCode, setOrderCode] = useState(() => createOrderCode());
  const [createdAt, setCreatedAt] = useState(() => new Date());
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setOrderCode(createOrderCode());
    setCreatedAt(new Date());
    setStatusMessage('');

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

      if (event.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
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
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, [isOpen, onClose]);

  const total = useMemo(() => getCartTotal(items), [items]);
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const shippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const shippingProgress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);
  const freeShippingUnlocked = total >= FREE_SHIPPING_THRESHOLD && total > 0;

  const ticketPayload = useMemo(
    () => ({
      orderCode,
      customerName,
      paymentMethod,
      notes,
      items,
      createdAt,
    }),
    [orderCode, customerName, paymentMethod, notes, items, createdAt],
  );

  const ticketSvg = useMemo(
    () => (items.length > 0 ? generateOrderTicketSvg(ticketPayload) : ''),
    [items.length, ticketPayload],
  );

  const ticketPreviewSrc = useMemo(() => {
    if (!ticketSvg) return '';
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ticketSvg)}`;
  }, [ticketSvg]);

  if (!isOpen) return null;

  const handleDownloadPng = async () => {
    if (!ticketSvg) return;
    try {
      await downloadTicketAsPng(ticketSvg, `ticket-${orderCode.toLowerCase()}.png`);
      setStatusMessage('Ticket PNG descargado. Puedes adjuntarlo en tu mensaje de WhatsApp.');
    } catch {
      downloadSvgFile(ticketSvg, `ticket-${orderCode.toLowerCase()}.svg`);
      setStatusMessage('Ticket SVG descargado correctamente.');
    }
  };

  const handleDownloadSvg = () => {
    if (!ticketSvg) return;
    downloadSvgFile(ticketSvg, `ticket-${orderCode.toLowerCase()}.svg`);
    setStatusMessage('Ticket SVG descargado correctamente.');
  };

  const handleSendWhatsApp = async () => {
    if (items.length === 0) return;
    await handleDownloadPng();
    const url = buildWhatsAppOrderUrl(ticketPayload);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        {/* 1. Header fijo */}
        <div className="drawer-header">
          <div>
            <h2 id="cart-drawer-title" className="drawer-title">
              Tu pedido ({itemCount})
            </h2>
            <p className="drawer-subtitle">Recojo en tienda · {STORE_CONFIG.pickupAddress}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="dialog-close drawer-close"
            onClick={onClose}
            aria-label="Cerrar panel de pedido"
          >
            <StoreIcon name="close" size={18} />
          </button>
        </div>

        {/* 2. Contenido scrollable */}
        <div className="drawer-body">
          {/* Barra de progreso de envío gratis local */}
          <div className={`shipping-progress-card${freeShippingUnlocked ? ' is-unlocked' : ''}`}>
            <div className="shipping-progress-head">
              <StoreIcon name="truck" size={17} />
              <span>
                {items.length === 0
                  ? `Envío gratis local desde ${formatPrice(FREE_SHIPPING_THRESHOLD)} (recojo en tienda siempre gratis)`
                  : freeShippingUnlocked
                    ? '¡Desbloqueaste envío gratis en Huánuco!'
                    : `Te faltan ${formatPrice(shippingRemaining)} para envío gratis local`}
              </span>
            </div>
            <div
              className="shipping-progress-track"
              role="progressbar"
              aria-label="Progreso hacia envío gratis"
              aria-valuenow={Math.round(shippingProgress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="shipping-progress-fill"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>

          {items.length === 0 ? (
            <EmptyState
              variant="cart"
              className="drawer-empty"
              title="Tu pedido está vacío"
              description="Agrega útiles escolares, papelería o exámenes UNHEVAL para generar tu ticket visual y coordinar por WhatsApp."
              actionLabel="Explorar catálogo"
              onAction={onClose}
            />
          ) : (
            <>
              <div className="cart-list-toolbar">
                <span className="cart-swipe-hint">
                  Desliza a la izquierda un artículo para archivar o eliminar
                </span>
                <button type="button" className="btn-link-danger" onClick={onClearCart}>
                  Vaciar
                </button>
              </div>

              <ul className="cart-items-list">
                {items.map((item) => (
                  <SwipeableCartItem
                    key={item.key}
                    item={item}
                    onUpdateQuantity={onUpdateQuantity}
                    onArchiveItem={onArchiveItem}
                    onRemoveItem={onRemoveItem}
                  />
                ))}
              </ul>

              <div className="checkout-box">
                <div className="form-field">
                  <label htmlFor="order-customer-name" className="field-label">
                    Tu nombre (para el ticket de recojo)
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    className="field-input"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Ej. María Pérez"
                  />
                </div>

                <fieldset className="payment-fieldset">
                  <legend className="field-label">Medio de pago</legend>
                  <div className="payment-options">
                    {PAYMENT_METHODS.map((method) => (
                      <label
                        key={method.id}
                        className={`payment-option${paymentMethod === method.id ? ' is-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name="payment-method"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={() => setPaymentMethod(method.id)}
                        />
                        <span>
                          <strong>{method.label}</strong>
                          <small>{method.hint}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="field-hint">{STORE_CONFIG.paymentRestrictionNote}</p>
                </fieldset>

                <div className="form-field">
                  <label htmlFor="order-notes" className="field-label">
                    Nota adicional (opcional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    className="field-input"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Ej. Paso a recoger a las 4:00 p. m."
                  />
                </div>
              </div>

              <details className="ticket-preview-details">
                <summary>Vista previa del ticket ({orderCode})</summary>
                <div className="ticket-preview-section">
                  <div className="ticket-preview-frame">
                    <img
                      src={ticketPreviewSrc}
                      alt={`Ticket visual de pedido ${orderCode} de Copias Gela`}
                      className="ticket-preview-img"
                    />
                  </div>

                  {statusMessage && (
                    <p className="ticket-status" role="status">
                      {statusMessage}
                    </p>
                  )}

                  <div className="ticket-secondary-actions">
                    <button
                      type="button"
                      className="button button-ghost"
                      onClick={handleDownloadPng}
                    >
                      Descargar PNG
                    </button>
                    <button
                      type="button"
                      className="button button-ghost"
                      onClick={handleDownloadSvg}
                    >
                      Descargar SVG
                    </button>
                  </div>
                </div>
              </details>
            </>
          )}

          {archivedItems.length > 0 && (
            <section className="archived-items-box" aria-label="Artículos archivados">
              <h3>Archivados para después ({archivedItems.length})</h3>
              <ul className="archived-items-list">
                {archivedItems.map((item) => (
                  <li key={item.key} className="archived-item-row">
                    <div className="archived-item-meta">
                      <strong>{item.name}</strong>
                      <span>{formatPrice(item.unitPrice)}</span>
                    </div>
                    <div className="archived-item-actions">
                      <button
                        type="button"
                        className="archived-restore-btn"
                        onClick={() => onRestoreArchivedItem(item.key)}
                      >
                        Devolver
                      </button>
                      <button
                        type="button"
                        className="archived-delete-btn"
                        onClick={() => onRemoveArchivedItem(item.key)}
                        aria-label={`Eliminar definitivamente ${item.name}`}
                      >
                        Quitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* 3. Footer sticky con subtotal y checkout */}
        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-subtotal-row">
              <span>Subtotal estimado</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <Magnet
              padding={80}
              maxOffset={8}
              magnetStrength={4}
              spring={{ stiffness: 180, damping: 16, mass: 1 }}
              wrapperClassName="magnet-wrap magnet-wrap-block"
            >
              <button
                type="button"
                className="button button-primary drawer-checkout-btn"
                onClick={handleSendWhatsApp}
              >
                <StoreIcon name="whatsapp" size={18} />
                <span>Finalizar por WhatsApp · {formatPrice(total)}</span>
              </button>
            </Magnet>
          </div>
        )}
      </div>
    </div>
  );
}
