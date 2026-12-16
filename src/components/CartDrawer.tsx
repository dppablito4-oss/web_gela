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

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('yape');
  const [notes, setNotes] = useState('');
  const [orderCode, setOrderCode] = useState(() => createOrderCode());
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    setOrderCode(createOrderCode());
    setStatusMessage('');

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen, onClose]);

  const total = useMemo(() => getCartTotal(items), [items]);

  const ticketPayload = useMemo(
    () => ({
      orderCode,
      customerName,
      paymentMethod,
      notes,
      items,
      createdAt: new Date(),
    }),
    [orderCode, customerName, paymentMethod, notes, items],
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
      setStatusMessage('Ticket PNG descargado. Ya puedes adjuntarlo en tu mensaje de WhatsApp.');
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
      className="modal-backdrop drawer-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="drawer-header">
          <div>
            <h2 id="cart-drawer-title" className="drawer-title">
              Tu pedido ({items.reduce((sum, i) => sum + i.quantity, 0)})
            </h2>
            <p className="drawer-subtitle">Recojo en tienda · {STORE_CONFIG.pickupAddress}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close"
            style={{ position: 'static', float: 'none' }}
            onClick={onClose}
            aria-label="Cerrar carrito de compras"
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
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 20px' }}>
              <h3 className="empty-state-title">Tu carrito está vacío</h3>
              <p className="empty-state-text">
                Agrega útiles, cuadernos, papel bond o exámenes UNHEVAL para generar tu ticket
                visual y enviarlo por WhatsApp.
              </p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Explorar productos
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
                            −
                          </button>
                          <span className="qty-value">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-btn"
                            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
                            aria-label={`Aumentar cantidad de ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="btn-link-danger"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Quitar ${item.name} del carrito`}
                        >
                          Quitar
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
                  <label htmlFor="order-customer-name" className="filter-label">
                    Tu nombre (para el ticket de recojo)
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    className="text-input"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Ej. María Pérez"
                  />
                </div>

                <fieldset className="payment-fieldset">
                  <legend className="filter-label">Medio de pago</legend>
                  <div className="payment-options">
                    {PAYMENT_METHODS.map((method) => (
                      <label
                        key={method.id}
                        className={`payment-option ${paymentMethod === method.id ? 'is-selected' : ''}`}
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
                  <label htmlFor="order-notes" className="filter-label">
                    Nota adicional (opcional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    className="text-input"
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
                    Vaciar carrito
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
                  <button type="button" className="btn btn-primary" onClick={handleSendWhatsApp}>
                    Descargar ticket y enviar por WhatsApp
                  </button>
                  <div className="ticket-secondary-actions">
                    <button type="button" className="btn btn-secondary" onClick={handleDownloadPng}>
                      Solo descargar PNG
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleDownloadSvg}>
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
