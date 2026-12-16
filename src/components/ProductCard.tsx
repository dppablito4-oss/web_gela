import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { StoreIcon } from './StoreIcon';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
}

export function ProductCard({ product, onSelectProduct }: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-photo">
        <ProductImage src={product.image} alt={product.imageAlt} fallbackLabel="Foto no disponible" />
      </div>
      <div className="product-info">
        <p className="product-category">{CATEGORY_MAP[product.category].label}</p>
        <h3>
          <button className="product-title" type="button" onClick={() => onSelectProduct(product)}>{product.name}</button>
        </h3>
        <div className="product-bottom">
          <ProductPrice product={product} />
          <span className="product-arrow"><StoreIcon name="arrow" size={17} /></span>
        </div>
      </div>
    </article>
  );
}
