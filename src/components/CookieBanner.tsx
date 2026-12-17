import { useState } from 'react';

const COOKIE_CONSENT_KEY = 'copias-gela-cookies-consent-v1';

interface CookieBannerProps {
  hasMobileStickyBar: boolean;
  onOpenCookiesPolicy: () => void;
}

function readConsent(): string | null {
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY);
  } catch {
    return null;
  }
}

export function CookieBanner({ hasMobileStickyBar, onOpenCookiesPolicy }: CookieBannerProps) {
  const [consent, setConsent] = useState<string | null>(readConsent);

  if (consent) return null;

  const saveConsent = (value: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, value);
    } catch {
      // Ignora si localStorage está restringido
    }
    setConsent(value);
  };

  return (
    <aside
      className={`cookie-banner${hasMobileStickyBar ? ' has-mobile-sticky-bar' : ''}`}
      aria-label="Aviso de cookies y almacenamiento local"
    >
      <p className="cookie-banner-text">
        Usamos almacenamiento local necesario para tu carrito, favoritos y tema, y prevemos usar
        Google Analytics para mejorar el catálogo. Revisa la{' '}
        <button type="button" className="text-link" onClick={onOpenCookiesPolicy}>
          Política de Cookies
        </button>
        .
      </p>
      <div className="cookie-banner-actions">
        <button
          type="button"
          className="button button-ghost cookie-banner-btn"
          onClick={() => saveConsent('essential')}
        >
          Solo esenciales
        </button>
        <button
          type="button"
          className="button button-primary cookie-banner-btn"
          onClick={() => saveConsent('accepted')}
        >
          Aceptar
        </button>
      </div>
    </aside>
  );
}
