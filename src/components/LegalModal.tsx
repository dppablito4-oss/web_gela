import { useEffect, useRef } from 'react';
import {
  COOKIE_BROWSER_GUIDES,
  LEGAL_DOCUMENTS,
  LEGAL_DRAFT_NOTICE,
  type LegalDocId,
} from '../data/legalDocuments';
import { StoreIcon } from './StoreIcon';

interface LegalModalProps {
  activeDoc: LegalDocId;
  onSelectDoc: (doc: LegalDocId) => void;
  onClose: () => void;
}

const DOC_ORDER: LegalDocId[] = ['terminos', 'privacidad', 'cookies'];

export function LegalModal({ activeDoc, onSelectDoc, onClose }: LegalModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      dialog.close();
      document.body.style.overflow = originalOverflow;
      if (previousFocused?.isConnected) previousFocused.focus({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [activeDoc]);

  const doc = LEGAL_DOCUMENTS[activeDoc];

  return (
    <dialog
      ref={dialogRef}
      className="legal-dialog"
      aria-labelledby="legal-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="legal-header">
        <div>
          <h2 id="legal-modal-title" className="drawer-title">
            {doc.title}
          </h2>
          <p className="drawer-subtitle">{doc.subtitle}</p>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          className="dialog-close"
          onClick={onClose}
          aria-label="Cerrar información legal"
        >
          <StoreIcon name="close" size={18} />
        </button>
      </div>

      <div className="legal-tabs" role="tablist" aria-label="Documentos legales">
        {DOC_ORDER.map((docId) => {
          const item = LEGAL_DOCUMENTS[docId];
          const isSelected = docId === activeDoc;
          return (
            <button
              key={docId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`legal-tab-btn${isSelected ? ' is-active' : ''}`}
              onClick={() => onSelectDoc(docId)}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      <div ref={bodyRef} className="legal-body">
        {doc.sections.map((section) => (
          <section key={section.heading} className="legal-section">
            <h3>{section.heading}</h3>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {section.bullets && (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {doc.cookieTable && (
          <div className="legal-table-wrap">
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Nombre / Clave</th>
                  <th>Proveedor</th>
                  <th>Tipo</th>
                  <th>Finalidad</th>
                  <th>Duración</th>
                </tr>
              </thead>
              <tbody>
                {doc.cookieTable.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <code>{row.name}</code>
                    </td>
                    <td>{row.provider}</td>
                    <td>{row.type}</td>
                    <td>{row.purpose}</td>
                    <td>{row.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeDoc === 'cookies' && (
          <section className="legal-section">
            <h3>{COOKIE_BROWSER_GUIDES.heading}</h3>
            {COOKIE_BROWSER_GUIDES.paragraphs?.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {COOKIE_BROWSER_GUIDES.bullets && (
              <ul>
                {COOKIE_BROWSER_GUIDES.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            )}
          </section>
        )}

        <p className="legal-disclaimer" role="note">
          {LEGAL_DRAFT_NOTICE}
        </p>
      </div>
    </dialog>
  );
}
