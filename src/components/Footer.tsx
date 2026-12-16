import { STORE_CONFIG } from '../config/store';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="footer-title">{STORE_CONFIG.name}</h2>
            <p className="footer-text">
              Librería, útiles escolares, artículos de oficina y papelería para todo público.
              También ofrecemos fotocopias B/N y color, espiralados, anillados y exámenes de
              admisión UNHEVAL desde 2020.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Recojo y pagos</h3>
            <ul className="footer-list">
              <li>
                <strong>Dirección:</strong> {STORE_CONFIG.pickupAddress}
              </li>
              <li>
                <strong>Pagos:</strong> Efectivo, Yape y Plin (sin transferencias ni tarjetas).
              </li>
              <li>
                <strong>Pedidos:</strong> Ticket visual y coordinación por WhatsApp.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">Aclaración de servicios</h3>
            <p className="footer-text">
              El centro de copiado realiza exclusivamente fotocopias, espiralados y anillados (no
              realizamos impresiones digitales ni escaneos).
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {STORE_CONFIG.name} — {STORE_CONFIG.tagline}
          </span>
          <span>{STORE_CONFIG.pickupAddress}</span>
        </div>
      </div>
    </footer>
  );
}
