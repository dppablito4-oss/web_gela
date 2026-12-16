import { useEffect, useMemo, useRef, useState } from 'react';
import { PAYMENT_METHODS, STORE_CONFIG, type PaymentMethodId } from '../config/store';
import type { CartItem } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import {
  buildWhatsAppOrderUrl,
  createOrderCode,
  downloadSvgFile,
  downloadTicketAsPng,
  formatItemVariantSummary,
  generateOrderTicketSvg,
  getCartTotal,
} from '../utils/ticketSvg';
import Magnet from './reactbits/Magnet';
import { StoreIcon } from './StoreIcon';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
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

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state drawer-empty">
              <h3>Tu pedido está vacío</h3>
              <p>
                Agrega útiles, cuadernos, papel bond o exámenes UNHEVAL para generar tu ticket
                visual y enviarlo por WhatsApp.
              </p>
              <button type="button" className="button button-primary" onClick={onClose}>
                Explorar catálogo
              </button>
            </div>
          ) : (
            <>
              <ul className="cart-items-list">
                {items.map((item) => {
                  const variantSummary = formatItemVariantSummary(item);
                  return (
                    <li key={item.key} className="cart-item">
                      <div className="cart-item-info">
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
                        <div className="cart-item-price">
                          {formatPrice(item.unitPrice)} × {item.quantity} ={' '}
                          <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
                        </div>
                      </div>

                      <div className="cart-item-actions">
                        <div className="qty-stepper" aria-label={`Cantidad de ${item.name}`}>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
                            aria-label={`Disminuir cantidad de ${item.name}`}
                          >
                            <StoreIcon name="minus" size={15} />
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Aumentar cantidad de ${item.name}`}
                          >
                            <StoreIcon name="plus" size={15} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="btn-link-danger"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Quitar ${item.name} del pedido`}
                        >
                          <StoreIcon name="trash" size={14} />
                          <span>Quitar</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="cart-total-row">
                <span>Total estimado</span>
                <strong>{formatPrice(total)}</strong>
              </div>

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

                <div className="pickup-card">
                  <strong>Recojo en tienda:</strong> {STORE_CONFIG.pickupAddress}
                </div>
              </div>

              <div className="ticket-preview-section">
                <div className="ticket-preview-header">
                  <h3>Vista previa del ticket ({orderCode})</h3>
                  <button type="button" className="btn-link-danger" onClick={onClearCart}>
                    Vaciar pedido
                  </button>
                </div>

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

                <div className="ticket-actions">
                  <Magnet
                    padding={80}
                    maxOffset={10}
                    magnetStrength={4}
                    spring={{ stiffness: 180, damping: 16, mass: 1 }}
                    wrapperClassName="magnet-wrap magnet-wrap-block"
                  >
                    <button
                      type="button"
                      className="button button-primary"
                      style={{ width: '100%' }}
                      onClick={handleSendWhatsApp}
                    >
                      <StoreIcon name="whatsapp" size={18} />
                      <span>Descargar ticket y enviar por WhatsApp</span>
                    </button>
                  </Magnet>
                  <div className="ticket-secondary-actions">
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={handleDownloadPng}
                    >
                      Solo descargar PNG
                    </button>
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={handleDownloadSvg}
                    >
                      Descargar SVG
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
