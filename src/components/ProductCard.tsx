import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
}

export function ProductCard({ product, onSelectProduct }: ProductCardProps) {
  const category = CATEGORY_MAP[product.category];
  const colorCount = product.colorVariants?.length ?? 0;
  const visibleColors = product.colorVariants?.slice(0, 6) ?? [];

  return (
    <article className="product-card">
      <div className="product-media-wrap">
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          fallbackLabel={product.name}
        />
        <div className="product-badges">
          {product.badge && <span className="badge badge-warm">{product.badge}</span>}
          {!product.inStock && <span className="badge badge-out">Agotado</span>}
        </div>
      </div>

      <div className="product-body">
        <span className="product-category">{category?.shortLabel ?? product.category}</span>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-description">{product.shortDescription}</p>

        {visibleColors.length > 0 && (
          <div className="card-swatch-row" aria-label={`Disponible en ${colorCount} colores`}>
            {visibleColors.map((color) => (
              <span
                key={color.id}
                className="card-swatch-dot"
                style={{ backgroundColor: color.hex }}
                title={color.name}
                aria-hidden="true"
              />
            ))}
            {colorCount > visibleColors.length && (
              <span className="card-swatch-more">+{colorCount - visibleColors.length}</span>
            )}
          </div>
        )}

        <div className="product-footer">
          <div className="price-block">
            <span className="product-price">{formatPrice(product.price)}</span>
            <span className="product-unit">{product.unit}</span>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectProduct(product)}
            aria-label={`Elegir o ver detalle de ${product.name}`}
          >
            {colorCount > 0 || (product.optionVariants?.length ?? 0) > 0
              ? 'Elegir'
              : 'Ver detalle'}
          </button>
        </div>
      </div>
    </article>
  );
}
