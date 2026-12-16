import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';

export function ProductPrice({ product }: { product: Product }) {
  const previousPrice = product.previousPrice;
  const onSale = previousPrice !== undefined && previousPrice > product.price;
  return (
    <div className={`product-price${onSale ? ' product-on-sale' : ''}`}>
      {onSale && <s><span className="sr-only">Antes </span>{formatPrice(previousPrice)}</s>}
      <span><span className="sr-only">{onSale ? 'Ahora ' : 'Precio '}</span>{formatPrice(product.price)}</span>
    </div>
  );
}
