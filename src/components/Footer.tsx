import { STOREFRONT } from '../data/storefront';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

export function Footer() {
  return (
    <footer className="store-footer">
      <div className="container footer-layout">
        <StoreBrand />
        <p>Catálogo de muestra con precios referenciales.</p>
        <span className="footer-location"><StoreIcon name="pin" size={17} />{STOREFRONT.city}</span>
      </div>
    </footer>
  );
}
