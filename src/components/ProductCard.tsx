import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { LikeButton } from './LikeButton';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { RatingStars } from './RatingStars';
import { StoreIcon } from './StoreIcon';

export type CardMediaRatio = 'square' | 'tall' | 'wide' | 'landscape';

const MEDIA_DIMENSIONS: Record<CardMediaRatio, { width: number; height: number }> = {
  square: { width: 400, height: 400 },
  tall: { width: 360, height: 450 },
  wide: { width: 450, height: 360 },
  landscape: { width: 480, height: 360 },
};

interface ProductCardProps {
  product: Product;
  isLiked?: boolean;
  mediaRatio?: CardMediaRatio;
  compact?: boolean;
  onToggleLike?: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceElement?: HTMLElement | null) => void;
}

export function ProductCard({
  product,
  isLiked = false,
  mediaRatio = 'square',
  compact = false,
  onToggleLike,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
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
  const soldOut = !product.inStock;
  const dims = MEDIA_DIMENSIONS[mediaRatio];
  const colorCount = product.colorVariants?.length ?? 0;
  const optionCount = product.sizeOptions?.length ?? 0;
  const variantHintParts: string[] = [];
  if (colorCount > 1) variantHintParts.push(`${colorCount} colores`);
  if (optionCount > 1) variantHintParts.push(`${optionCount} opciones`);
  const variantSummary = variantHintParts.length > 0 ? ` · ${variantHintParts.join(' · ')}` : '';

  const handleQuickAdd = (event: MouseEvent<HTMLButtonElement>) => {
    if (soldOut) return;
    onAddToCart(product, event.currentTarget);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      className={`product-card${compact ? ' product-card-compact' : ''}${soldOut ? ' is-soldout' : ''}`}
    >
      <div className={`product-photo product-photo-${mediaRatio}`}>
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          fallbackLabel="Foto no disponible"
          className="product-image product-image-primary"
          width={dims.width}
          height={dims.height}
        />
        {product.hoverImage && (
          <ProductImage
            src={product.hoverImage}
            alt=""
            fallbackLabel=""
            showSkeleton={false}
            className="product-image product-image-hover"
            width={dims.width}
            height={dims.height}
          />
        )}

        <div className="product-badges">
          <span className="product-category-badge">
            {CATEGORY_MAP[product.category]?.shortLabel ?? product.category}
          </span>
          {soldOut ? (
            <span className="status-badge status-badge-soldout">Agotado</span>
          ) : (
            <>
              {product.isNew && (
                <span className="status-badge status-badge-new">Nuevo</span>
              )}
              {hasDiscount && (
                <span className="status-badge status-badge-sale">Oferta</span>
              )}
            </>
          )}
        </div>

        {onToggleLike && (
          <div className="product-like-slot">
            <LikeButton
              productName={product.name}
              isLiked={isLiked}
              onToggle={() => onToggleLike(product.id)}
              size="card"
            />
          </div>
        )}
      </div>

      <div className="product-info">
        <h3>
          <button
            className="product-title"
            type="button"
            data-product-trigger={product.id}
            onClick={() => onSelectProduct(product)}
          >
            <span className="product-title-text">{product.name}</span>
          </button>
        </h3>
        <p className="product-card-desc">
          {product.shortDescription || product.description}
        </p>
        <div className="product-meta-row">
          <RatingStars
            rating={product.rating}
            reviewCount={product.reviewCount}
            size={13}
          />
          <span className="product-unit">
            {product.unit}
            {variantSummary}
          </span>
        </div>

        <div className="product-bottom">
          <ProductPrice product={product} />
          <button
            type="button"
            className={`product-add-btn${justAdded ? ' is-added' : ''}`}
            onClick={handleQuickAdd}
            disabled={soldOut}
            aria-label={
              soldOut
                ? `${product.name} agotado temporalmente`
                : `Agregar ${product.name} al pedido`
            }
          >
            {soldOut ? (
              <>
                <StoreIcon name="close" size={15} className="product-add-soldout-icon" />
                <span className="product-add-label">Agotado</span>
              </>
            ) : (
              <>
                <StoreIcon name={justAdded ? 'check' : 'cart'} size={16} />
                <span className="product-add-label">
                  {justAdded ? 'Agregado' : 'Agregar'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
