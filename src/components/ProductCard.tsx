import { useEffect, useRef, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { RatingStars } from './RatingStars';
import { StoreIcon } from './StoreIcon';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onSelectProduct, onAddToCart }: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const hasDiscount =
    product.previousPrice !== undefined && product.previousPrice > product.price;

  const handleQuickAdd = () => {
    onAddToCart(product);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article className="product-card">
      <div className="product-photo">
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          fallbackLabel="Foto no disponible"
          className="product-image product-image-primary"
          eager
        />
        {product.hoverImage && (
          <ProductImage
            src={product.hoverImage}
            alt={product.hoverImageAlt || product.imageAlt}
            fallbackLabel="Vista en contexto"
            className="product-image product-image-hover"
          />
        )}
        {hasDiscount && <span className="product-sale-tag">Oferta</span>}
      </div>

      <div className="product-info">
        <p className="product-category">{CATEGORY_MAP[product.category].label}</p>
        <h3>
          <button
            className="product-title"
            type="button"
            onClick={() => onSelectProduct(product)}
          >
            {product.name}
          </button>
        </h3>
        <RatingStars
          rating={product.rating}
          reviewCount={product.reviewCount}
          size={14}
        />
        <p className="product-unit">{product.unit}</p>

        <div className="product-bottom">
          <ProductPrice product={product} />
          <button
            type="button"
            className={`product-add-btn${justAdded ? ' is-added' : ''}`}
            onClick={handleQuickAdd}
            aria-label={`Agregar ${product.name} al pedido`}
          >
            <StoreIcon name={justAdded ? 'check' : 'plus'} size={15} />
            <span>{justAdded ? 'Agregado' : 'Agregar'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
