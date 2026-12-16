export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h2 className="footer-title">Copias Gela</h2>
            <p className="footer-text">
              Librería, útiles escolares, artículos de oficina y papelería para todo público.
              También ofrecemos fotocopias B/N y color, espiralados, anillados y exámenes de
              admisión UNHEVAL.
            </p>
          </div>

          <div>
            <h3 className="footer-heading">Secciones</h3>
            <ul className="footer-list">
              <li>
                <a href="#inicio">Inicio</a>
              </li>
              <li>
                <a href="#catalogo">Catálogo de librería</a>
              </li>
              <li>
                <a href="#servicios">Fotocopias y exámenes UNHEVAL</a>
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
          <span>© {new Date().getFullYear()} Copias Gela — Librería y centro de fotocopiado</span>
          <span>Catálogo base · Próximamente carrito y pedidos</span>
        </div>
      </div>
    </footer>
  );
}
