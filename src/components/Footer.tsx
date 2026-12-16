import { STOREFRONT } from '../data/storefront';
import { StoreIcon } from './StoreIcon';

export function Footer() {
  return (
    <footer className="store-footer">
      <div className="container footer-layout">
        <a className="brand" href="#inicio">
          <span className="brand-mark"><StoreIcon name="logo" size={22} /></span>
          <span>{STOREFRONT.name}</span>
        </a>
        <p>Catálogo de muestra con precios referenciales.</p>
        <span className="footer-location"><StoreIcon name="pin" size={17} />{STOREFRONT.city}</span>
      </div>
    </footer>
  );
}
