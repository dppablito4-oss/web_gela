import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { Product } from '../types/product';
import { LikeButton } from './LikeButton';
import { ProductImage } from './ProductImage';
import { ProductPrice } from './ProductPrice';
import { RatingStars } from './RatingStars';
import { StoreIcon } from './StoreIcon';

interface CarouselMiniPdpCardProps {
  product: Product;
  isLiked?: boolean;
  onToggleLike?: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceElement?: HTMLElement | null) => void;
}

export function CarouselMiniPdpCard({
  product,
  isLiked = false,
  onToggleLike,
  onSelectProduct,
  onAddToCart,
}: CarouselMiniPdpCardProps) {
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

  const categoryLabel = CATEGORY_MAP[product.category]?.label ?? product.category;
  const specTags =
    product.specs.length > 0
      ? product.specs.slice(0, 2).map((spec) => spec.value)
      : (product.sizeOptions ?? []).slice(0, 2).map((option) => option.label);
  const colorList = product.colorVariants ?? [];
  const visibleColors = colorList.slice(0, 4);
  const extraColorsCount = Math.max(0, colorList.length - visibleColors.length);
  const hasMetaRow = specTags.length > 0 || visibleColors.length > 0;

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
    <article className={`mini-pdp-card${soldOut ? ' is-soldout' : ''}`}>
      <div className="mini-pdp-media">
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          fallbackLabel="Foto no disponible"
          className="product-image product-image-primary"
          width={320}
          height={320}
        />
        {product.hoverImage && (
          <ProductImage
            src={product.hoverImage}
            alt=""
            fallbackLabel=""
            showSkeleton={false}
            className="product-image product-image-hover"
            width={320}
            height={320}
          />
        )}

        {onToggleLike && (
          <div className="mini-pdp-like-slot">
            <LikeButton
              productName={product.name}
              isLiked={isLiked}
              onToggle={() => onToggleLike(product.id)}
              size="card"
            />
          </div>
        )}
      </div>

      <div className="mini-pdp-body">
        <div className="mini-pdp-top">
          <span className="mini-pdp-category">
            {categoryLabel} · {product.unit}
          </span>
          {(soldOut || product.isNew || hasDiscount) && (
            <div className="mini-pdp-badges">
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
          )}
        </div>

        <h3>
          <button
            type="button"
            className="mini-pdp-title"
            data-product-trigger={product.id}
            onClick={() => onSelectProduct(product)}
          >
            <span className="mini-pdp-title-text">{product.name}</span>
          </button>
        </h3>

        <RatingStars
          rating={product.rating}
          reviewCount={product.reviewCount}
          size={13}
        />

        <p className="mini-pdp-desc">
          {product.shortDescription || product.description}
        </p>

        {hasMetaRow && (
          <div className="mini-pdp-meta">
            {specTags.map((label) => (
              <span key={label} className="mini-pdp-spec-chip">
                {label}
              </span>
            ))}
            {visibleColors.length > 0 && (
              <span className="mini-pdp-swatches" aria-hidden="true">
                {visibleColors.map((color) => (
                  <span
                    key={color.id}
                    className="mini-pdp-swatch-dot"
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
                {extraColorsCount > 0 && (
                  <span className="mini-pdp-swatch-more">+{extraColorsCount}</span>
                )}
              </span>
            )}
          </div>
        )}

        <div className="mini-pdp-footer">
          <ProductPrice product={product} />
          <div className="mini-pdp-actions">
            <span className="mini-pdp-detail-cue" aria-hidden="true">
              Ver ficha <StoreIcon name="arrow" size={14} />
            </span>
            <button
              type="button"
              className={`product-add-btn mini-pdp-add-btn${justAdded ? ' is-added' : ''}`}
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
      </div>
    </article>
  );
}
