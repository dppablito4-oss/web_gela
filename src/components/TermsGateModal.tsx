import { useEffect, useRef, useState } from 'react';
import type { LegalDocId } from '../data/legalDocuments';
import { lockPageScroll } from '../utils/scrollLock';
import { StoreIcon } from './StoreIcon';

interface TermsGateModalProps {
  onOpenLegalDoc: (doc: LegalDocId) => void;
  onAccept: () => void;
  onCancel: () => void;
}

export function TermsGateModal({ onOpenLegalDoc, onAccept, onCancel }: TermsGateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const checkboxRef = useRef<HTMLInputElement | null>(null);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseScrollLock = lockPageScroll(dialog);
    dialog.showModal();
    checkboxRef.current?.focus();

    return () => {
      dialog.close();
      releaseScrollLock();
      if (previousFocused?.isConnected) previousFocused.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="terms-gate-dialog"
      aria-labelledby="terms-gate-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onCancel();
      }}
    >
      <div className="legal-header">
        <div>
          <h2 id="terms-gate-title" className="drawer-title">
            Antes de abrir WhatsApp
          </h2>
          <p className="drawer-subtitle">Condiciones de reserva, stock y recojo en Copias Gela</p>
        </div>
        <button
          type="button"
          className="dialog-close"
          onClick={onCancel}
          aria-label="Cancelar envío por WhatsApp"
        >
          <StoreIcon name="close" size={18} />
        </button>
      </div>

      <div className="terms-gate-body">
        <ul className="terms-gate-summary">
          <li>
            <strong>Stock en tienda:</strong> sujeto a confirmación presencial; sin reserva
            confirmada el producto sigue a la venta en mostrador.
          </li>
          <li>
            <strong>Tolerancia de reserva:</strong> hasta máximo <strong>30 minutos</strong>{' '}
            después de la hora acordada; luego el pedido se libera sin lugar a reclamo.
          </li>
          <li>
            <strong>Pago y revisión en mostrador:</strong> pago presencial al recoger. Verificamos
            contigo cada artículo antes de entregar; una vez retirado de tienda no hay cambios ni
            devoluciones.
          </li>
        </ul>

        <p className="terms-gate-links">
          Puedes leer completos los{' '}
          <button type="button" className="text-link" onClick={() => onOpenLegalDoc('terminos')}>
            Términos y Condiciones
          </button>{' '}
          y la{' '}
          <button type="button" className="text-link" onClick={() => onOpenLegalDoc('privacidad')}>
            Política de Privacidad
          </button>
          .
        </p>

        <label className="terms-gate-check">
          <input
            ref={checkboxRef}
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span>
            He leído y acepto los Términos y Condiciones y la Política de Privacidad de Copias Gela.
          </span>
        </label>

        <div className="terms-gate-actions">
          <button type="button" className="button button-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button
            type="button"
            className="button button-primary"
            disabled={!accepted}
            onClick={onAccept}
          >
            <StoreIcon name="whatsapp" size={18} />
            <span>Aceptar y abrir WhatsApp</span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
