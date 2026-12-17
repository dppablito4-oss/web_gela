import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { STORE_CONFIG } from '../config/store';
import type { CartItem } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { lockPageScroll } from '../utils/scrollLock';
import {
  buildWhatsAppOrderUrl,
  canShareTicketImage,
  copyTextToClipboard,
  createOrderCode,
  downloadSvgFile,
  downloadTicketAsPng,
  formatWhatsAppOrderMessage,
  generateOrderTicketSvg,
  getCartTotal,
  isWhatsAppUrlTooLong,
  shareTicketAsPng,
} from '../utils/ticketSvg';
import { EmptyState } from './EmptyState';
import { StoreIcon } from './StoreIcon';
import { SwipeableCartItem } from './SwipeableCartItem';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  archivedItems: CartItem[];
  outOfStockProductIds?: Set<string>;
  onClose: () => void;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onArchiveItem: (key: string) => void;
  onRestoreArchivedItem: (key: string) => void;
  onRemoveArchivedItem: (key: string) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onWhatsAppAction?: (url: string, event: MouseEvent<HTMLAnchorElement>) => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function CartDrawer({
  isOpen,
  items,
  archivedItems,
  outOfStockProductIds,
  onClose,
  onUpdateQuantity,
  onArchiveItem,
  onRestoreArchivedItem,
  onRemoveArchivedItem,
  onRemoveItem,
  onClearCart,
  onWhatsAppAction,
}: CartDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const copyTimerRef = useRef<number | null>(null);
  const wasEmptyRef = useRef(items.length === 0);
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [orderCode, setOrderCode] = useState(() => createOrderCode());
  const [createdAt, setCreatedAt] = useState(() => new Date());
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedText, setCopiedText] = useState(false);

  const canShareImage = useMemo(() => canShareTicketImage(), []);

  useEffect(() => {
    if (items.length === 0) {
      wasEmptyRef.current = true;
    } else if (wasEmptyRef.current) {
      wasEmptyRef.current = false;
      setOrderCode(createOrderCode());
      setCreatedAt(new Date());
    }
  }, [items.length]);

  useEffect(() => {
    if (!isOpen) return;

    setCreatedAt(new Date());
    setStatusMessage('');
    setCopiedText(false);

    const releaseScrollLock = lockPageScroll(
      panelRef.current?.querySelector<HTMLElement>('.drawer-body') ?? null,
    );
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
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
      releaseScrollLock();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, [isOpen]);

  const total = useMemo(() => getCartTotal(items), [items]);
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const ticketPayload = useMemo(
    () => ({
      orderCode,
      customerName,
      notes,
      items,
      createdAt,
    }),
    [orderCode, customerName, notes, items, createdAt],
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
      await downloadTicketAsPng(ticketSvg, `boleta-${orderCode.toLowerCase()}.png`);
      setStatusMessage('Boleta PNG descargada.');
    } catch {
      downloadSvgFile(ticketSvg, `boleta-${orderCode.toLowerCase()}.svg`);
      setStatusMessage('Boleta SVG descargada correctamente.');
    }
  };

  const handleSharePng = async () => {
    if (!ticketSvg) return;
    try {
      const outcome = await shareTicketAsPng(ticketSvg, ticketPayload);
      if (outcome === 'shared') {
        setStatusMessage('Boleta compartida en PNG.');
      }
    } catch {
      await handleDownloadPng();
    }
  };

  const handleCopyText = async () => {
    if (items.length === 0) return;
    const ok = await copyTextToClipboard(formatWhatsAppOrderMessage(ticketPayload));
    if (ok) {
      setCopiedText(true);
      setStatusMessage('Texto formateado copiado para WhatsApp.');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedText(false);
        copyTimerRef.current = null;
      }, 2400);
    } else {
      setStatusMessage(
        'No se pudo copiar automáticamente. Usa el botón de WhatsApp o descarga la boleta.',
      );
    }
  };

  const handleClearAll = () => {
    setOrderCode(createOrderCode());
    onClearCart();
  };

  const whatsAppOrderUrl = items.length > 0 ? buildWhatsAppOrderUrl(ticketPayload) : undefined;
  const urlTooLong = isWhatsAppUrlTooLong(whatsAppOrderUrl);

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
        {/* 1. Header fijo simplificado */}
        <div className="drawer-header">
          <div>
            <h2 id="cart-drawer-title" className="drawer-title">
              Tu carrito
            </h2>
            <p className="drawer-subtitle">
              {itemCount} {itemCount === 1 ? 'artículo' : 'artículos'}
            </p>
          </div>
          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button type="button" className="btn-link-danger" onClick={handleClearAll}>
                Vaciar
              </button>
            )}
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
        </div>

        {/* Franja sutil de recojo en tienda */}
        <div className="drawer-pickup-bar">
          <StoreIcon name="pin" size={14} brand />
          <span>Recojo en tienda · {STORE_CONFIG.pickupAddress}</span>
        </div>

        {/* 2. Contenido scrollable */}
        <div className="drawer-body">
          {items.length === 0 ? (
            <EmptyState
              variant="cart"
              className="drawer-empty"
              title="Tu pedido está vacío"
              description="Agrega útiles escolares, papelería o exámenes UNHEVAL para preparar tu lista y generar tu boleta."
              actionLabel="Explorar catálogo"
              onAction={onClose}
            />
          ) : (
            <>
              <ul className="cart-items-list">
                {items.map((item) => (
                  <SwipeableCartItem
                    key={item.key}
                    item={item}
                    isOutOfStock={
                      !item.productId.startsWith('unheval-') &&
                      Boolean(outOfStockProductIds?.has(item.productId))
                    }
                    onUpdateQuantity={onUpdateQuantity}
                    onArchiveItem={onArchiveItem}
                    onRemoveItem={onRemoveItem}
                  />
                ))}
              </ul>

              <div className="checkout-box">
                <div className="form-field">
                  <label htmlFor="order-customer-name" className="field-label">
                    Tu nombre
                  </label>
                  <input
                    id="order-customer-name"
                    type="text"
                    className="field-input"
                    maxLength={60}
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Ej. María Pérez"
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="order-notes" className="field-label">
                    Nota (opcional)
                  </label>
                  <input
                    id="order-notes"
                    type="text"
                    className="field-input"
                    maxLength={140}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Ej. Paso a recoger a las 4:00 p. m."
                  />
                </div>
              </div>

              <section className="boleta-preview-card" aria-label="Vista previa de boleta">
                <div className="boleta-preview-header">
                  <div className="boleta-preview-title">
                    <StoreIcon name="receipt" size={18} brand />
                    <h3>Vista previa de boleta</h3>
                  </div>
                  <code className="boleta-code-badge">{orderCode}</code>
                </div>

                <div className="ticket-preview-frame">
                  <img
                    src={ticketPreviewSrc}
                    alt={`Boleta de pedido ${orderCode} de ${STORE_CONFIG.name}`}
                    className="ticket-preview-img"
                  />
                </div>

                <p className="boleta-wa-hint">
                  Por WhatsApp se envía esta boleta en texto formateado.{' '}
                  {whatsAppOrderUrl && (
                    <a
                      className="text-link boleta-direct-wa-link"
                      href={whatsAppOrderUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(event) => onWhatsAppAction?.(whatsAppOrderUrl, event)}
                    >
                      Abrir chat directo en WhatsApp
                    </a>
                  )}
                  {whatsAppOrderUrl ? ' ' : ''}
                  Si prefieres enviar la imagen, usa las opciones de abajo.
                </p>

                {urlTooLong && (
                  <p className="boleta-wa-warning" role="note">
                    El pedido es extenso para abrirlo directo en un enlace de WhatsApp. Si falla al
                    abrir, usa «Copiar texto» y pégalo en el chat.
                  </p>
                )}

                {statusMessage && (
                  <p className="ticket-status" role="status">
                    {statusMessage}
                  </p>
                )}

                <div className="ticket-secondary-actions">
                  <button
                    type="button"
                    className="button button-ghost boleta-action-btn"
                    onClick={handleDownloadPng}
                  >
                    <StoreIcon name="download" size={16} />
                    <span>Descargar PNG</span>
                  </button>

                  {canShareImage && (
                    <button
                      type="button"
                      className="button button-ghost boleta-action-btn"
                      onClick={handleSharePng}
                    >
                      <StoreIcon name="share" size={16} />
                      <span>Compartir</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="button button-ghost boleta-action-btn"
                    onClick={handleCopyText}
                  >
                    <StoreIcon name={copiedText ? 'check' : 'copy'} size={16} />
                    <span>{copiedText ? 'Texto copiado' : 'Copiar texto'}</span>
                  </button>
                </div>
              </section>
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

        {/* 3. Footer sticky con totales y acción principal */}
        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-totals-group">
              <div className="drawer-subtotal-row">
                <span>Subtotal estimado</span>
                <span>{formatPrice(total)}</span>
              </div>
              <div className="drawer-subtotal-row">
                <span>Recojo en tienda</span>
                <span>Gratis</span>
              </div>
              <div className="drawer-subtotal-row drawer-total-final">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            </div>
            {whatsAppOrderUrl ? (
              <a
                className="button button-primary drawer-checkout-btn"
                href={whatsAppOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(event) => onWhatsAppAction?.(whatsAppOrderUrl, event)}
              >
                <StoreIcon name="whatsapp" size={18} />
                Enviar boleta por WhatsApp
              </a>
            ) : (
              <>
                <button
                  type="button"
                  className="button button-primary drawer-checkout-btn"
                  onClick={handleCopyText}
                >
                  <StoreIcon name={copiedText ? 'check' : 'copy'} size={18} />
                  {copiedText ? 'Boleta copiada para WhatsApp' : 'Copiar boleta para WhatsApp'}
                </button>
                <p className="drawer-subtitle">Coordina disponibilidad y recojo en mostrador.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
