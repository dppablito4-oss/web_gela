import { useMemo, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { CategoryId, ColorVariant, Product, ProductReview } from '../types/product';
import { isLightColorHex } from '../utils/colorContrast';
import { formatPrice } from '../utils/formatPrice';
import { LikeButton } from './LikeButton';
import { ProductCarousel } from './ProductCarousel';
import { ProductImage } from './ProductImage';
import { RatingStars } from './RatingStars';
import { StoreIcon } from './StoreIcon';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  favoriteIds: string[];
  isCartOpen: boolean;
  onToggleLike: (productId: string) => void;
  onBack: () => void;
  onGoHome: () => void;
  onSelectCategory: (category: CategoryId) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    quantity: number,
    selectedSizeLabel?: string,
    priceOverride?: number,
    selectedColor?: ColorVariant,
  ) => void;
  onQuickAddRelated: (product: Product) => void;
  onOpenCart: () => void;
  onAddReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  favoriteIds,
  isCartOpen,
  onToggleLike,
  onBack,
  onGoHome,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onQuickAddRelated,
  onOpenCart,
  onAddReview,
}: ProductDetailPageProps) {
  const gallery = useMemo(
    () =>
      product.gallery && product.gallery.length > 0
        ? product.gallery
        : [{ src: product.image, alt: product.imageAlt }],
    [product],
  );

  const sizeOptions = useMemo(
    () =>
      product.sizeOptions && product.sizeOptions.length > 0
        ? product.sizeOptions
        : [{ id: 'default', label: product.unit, detail: 'Presentación estándar', priceDelta: 0 }],
    [product],
  );

  const colorOptions = useMemo(() => product.colorVariants ?? [], [product]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSizeId, setSelectedSizeId] = useState(sizeOptions[0].id);
  const [selectedColorId, setSelectedColorId] = useState<string>(colorOptions[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const activeSize =
    sizeOptions.find((option) => option.id === selectedSizeId) ?? sizeOptions[0];
  const activeColor = colorOptions.find((c) => c.id === selectedColorId);
  const unitPrice = Math.max(0, product.price + (activeSize.priceDelta ?? 0));
  const previousPrice =
    product.previousPrice !== undefined
      ? Math.max(unitPrice, product.previousPrice + (activeSize.priceDelta ?? 0))
      : undefined;
  const onSale = previousPrice !== undefined && previousPrice > unitPrice;
  const soldOut = !product.inStock;
  const isLiked = favoriteIds.includes(product.id);

  const visibleSpecs = useMemo(() => {
    if (!product.sizeOptions?.length) return product.specs;
    return product.specs.filter(
      (spec) => spec.label !== 'Formato' && spec.label !== 'Contenido',
    );
  }, [product.sizeOptions, product.specs]);

  const activePhoto = gallery[activeImageIndex] ?? gallery[0];
  const reviews = product.reviews ?? [];
  const category = CATEGORY_MAP[product.category];

  const handleAdd = () => {
    if (soldOut) return;
    onAddToCart(product, quantity, activeSize.label, unitPrice, activeColor);
    setAddedFeedback(true);
  };

  const handleReviewSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const author = reviewAuthor.trim();
    const comment = reviewComment.trim();
    if (!author || !comment) {
      setReviewError('Escribe tu nombre y un breve comentario para guardar la reseña.');
      setReviewSuccess(false);
      return;
    }
    onAddReview(product.id, {
      author,
      rating: reviewRating,
      comment,
      isSample: false,
    });
    setReviewAuthor('');
    setReviewRating(5);
    setReviewComment('');
    setReviewError('');
    setReviewSuccess(true);
  };

  return (
    <div className="pdp-page">
      <div className="container">
        <div className="pdp-topbar">
          <button type="button" className="button button-ghost pdp-back-btn" onClick={onBack}>
            <StoreIcon name="arrow" size={16} />
            <span>Volver al catálogo</span>
          </button>
        </div>

        <section className="pdp-grid" aria-labelledby="pdp-title">
          {/* Izquierda: galería con miniaturas a la izquierda */}
          <div className="pdp-gallery">
            <div className="pdp-thumbs" role="group" aria-label="Miniaturas del producto">
              {gallery.map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  className={`pdp-thumb${index === activeImageIndex ? ' is-active' : ''}`}
                  aria-pressed={index === activeImageIndex}
                  aria-label={`Ver imagen ${index + 1} de ${gallery.length}: ${item.alt}`}
                  onClick={() => setActiveImageIndex(index)}
                >
                  <ProductImage
                    src={item.src}
                    alt=""
                    fallbackLabel={`${index + 1}`}
                    width={76}
                    height={95}
                  />
                </button>
              ))}
            </div>

            <div className={`pdp-main-stage${soldOut ? ' is-soldout' : ''}`}>
              <ProductImage
                src={activePhoto.src}
                alt={activePhoto.alt}
                fallbackLabel="Foto no disponible"
                className="pdp-main-image"
                width={480}
                height={600}
                eager
              />
              <div className="product-badges">
                {soldOut ? (
                  <span className="status-badge status-badge-soldout">Agotado</span>
                ) : (
                  <>
                    {product.isNew && (
                      <span className="status-badge status-badge-new">Nuevo</span>
                    )}
                    {onSale && <span className="status-badge status-badge-sale">Oferta</span>}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Derecha: breadcrumbs, título, precio, selector, favoritos y reseñas */}
          <div className="pdp-summary">
            <nav className="pdp-breadcrumb" aria-label="Ruta del producto">
              <a
                href="#inicio"
                onClick={(e) => {
                  e.preventDefault();
                  onGoHome();
                }}
              >
                Inicio
              </a>
              <span className="pdp-breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <a
                href="#catalogo"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectCategory(product.category);
                }}
              >
                {category?.label ?? product.category}
              </a>
              <span className="pdp-breadcrumb-sep" aria-hidden="true">
                /
              </span>
              <strong aria-current="page">{product.name}</strong>
            </nav>

            <h1 id="pdp-title" className="pdp-title" tabIndex={-1}>
              {product.name}
            </h1>

            <div className="pdp-rating-row">
              <RatingStars
                rating={product.rating}
                reviewCount={product.reviewCount}
                size={16}
              />
              <a
                href="#pdp-reviews"
                className="pdp-reviews-anchor"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('pdp-reviews')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                {reviews.length > 0 ? 'Ver reseñas' : 'Escribir reseña'}
              </a>
              <LikeButton
                productName={product.name}
                isLiked={isLiked}
                onToggle={() => onToggleLike(product.id)}
                size="pdp"
              />
            </div>

            <div className={`pdp-price-block${onSale ? ' product-on-sale' : ''}`}>
              {onSale && previousPrice !== undefined && (
                <s>
                  <span className="sr-only">Antes </span>
                  {formatPrice(previousPrice)}
                </s>
              )}
              <span className="pdp-price-current">{formatPrice(unitPrice)}</span>
              <span className="pdp-unit-chip">{activeSize.label}</span>
            </div>

            <p className="pdp-description">{product.description}</p>

            {/* Selector de tamaño / formato */}
            <fieldset className="pdp-size-fieldset">
              <legend className="field-label">
                {product.sizeLabel || 'Tamaño o presentación'}
              </legend>
              <div className="pdp-size-options">
                {sizeOptions.map((option) => {
                  const isSelected = option.id === activeSize.id;
                  const delta = option.priceDelta ?? 0;
                  return (
                    <label
                      key={option.id}
                      className={`pdp-size-option${isSelected ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="pdp-size"
                        value={option.id}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedSizeId(option.id);
                          setAddedFeedback(false);
                        }}
                      />
                      <span className="pdp-size-title">{option.label}</span>
                      {option.detail && (
                        <small className="pdp-size-detail">{option.detail}</small>
                      )}
                      {delta !== 0 && (
                        <span className="pdp-size-delta">
                          {delta > 0 ? `+${formatPrice(delta)}` : formatPrice(delta)}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {colorOptions.length > 0 && (
              <div className="pdp-color-block">
                <span className="field-label">
                  Color{activeColor ? `: ${activeColor.name}` : ''}
                </span>
                <div className="pdp-color-swatches" role="group" aria-label="Color del artículo">
                  {colorOptions.map((color) => {
                    const selected = color.id === activeColor?.id;
                    const light = isLightColorHex(color.hex);
                    return (
                      <button
                        key={color.id}
                        type="button"
                        className={`facet-swatch-btn${selected ? ' is-selected' : ''}`}
                        aria-pressed={selected}
                        aria-label={`Color ${color.name}`}
                        title={color.name}
                        onClick={() => {
                          setSelectedColorId(color.id);
                          setAddedFeedback(false);
                        }}
                      >
                        <span
                          className="facet-swatch-circle"
                          style={{
                            backgroundColor: color.hex,
                            color: light ? '#0b0b0c' : '#ffffff',
                          }}
                        >
                          {selected && <StoreIcon name="check" size={14} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stepper + Botón Agregar al pedido */}
            <div className="pdp-buy-row">
              <div className="qty-stepper" role="group" aria-label={`Cantidad de ${product.name}`}>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                  disabled={quantity <= 1 || soldOut}
                >
                  <StoreIcon name="minus" size={16} />
                </button>
                <span className="qty-value" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Aumentar cantidad"
                  disabled={soldOut || quantity >= 99}
                >
                  <StoreIcon name="plus" size={16} />
                </button>
              </div>

              <button
                type="button"
                className="button button-primary pdp-add-btn"
                onClick={handleAdd}
                disabled={soldOut}
              >
                {soldOut
                  ? 'Agotado temporalmente'
                  : `Agregar al pedido · ${formatPrice(unitPrice * quantity)}`}
              </button>
            </div>

            {addedFeedback && (
              <div className="modal-added-bar" role="status">
                <span>
                  Se {quantity === 1 ? 'agregó 1 unidad' : `agregaron ${quantity} unidades`} (
                  {activeSize.label}) a tu pedido.
                </span>
                <button type="button" className="text-link" onClick={onOpenCart}>
                  Ver pedido
                </button>
              </div>
            )}

            <dl className="product-specs pdp-specs">
              <div>
                <dt>{product.sizeLabel || 'Presentación'}</dt>
                <dd>{activeSize.label}</dd>
              </div>
              {activeSize.detail && (
                <div>
                  <dt>Detalle de variante</dt>
                  <dd>{activeSize.detail}</dd>
                </div>
              )}
              {visibleSpecs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>

            {/* Sección de reseñas integrada a la derecha */}
            <section id="pdp-reviews" className="pdp-reviews" aria-labelledby="pdp-reviews-heading">
              <div className="pdp-reviews-header">
                <div>
                  <h2 id="pdp-reviews-heading">Reseñas</h2>
                  <p className="pdp-reviews-note">
                    {reviews.some((review) => review.isSample)
                      ? 'Las valoraciones iniciales son de muestra. Tu reseña se guarda en este navegador.'
                      : 'Tu reseña se guarda en este navegador.'}
                  </p>
                </div>
                <RatingStars
                  rating={product.rating}
                  reviewCount={reviews.length}
                  size={15}
                />
              </div>

              {reviews.length > 0 ? (
                <ul className="pdp-reviews-list">
                  {reviews.map((review) => (
                    <li key={review.id} className="pdp-review-card">
                      <div className="pdp-review-meta">
                        <strong>{review.author}</strong>
                        <span>{review.date}</span>
                      </div>
                      <RatingStars rating={review.rating} showCount={false} size={13} />
                      <p className="pdp-review-comment">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="pdp-reviews-empty">
                  Aún no hay reseñas. Sé el primero en compartir tu opinión.
                </p>
              )}

              <form className="pdp-review-form" onSubmit={handleReviewSubmit} noValidate>
                <h3>Deja tu reseña</h3>
                <div className="pdp-review-form-row">
                  <div className="form-field">
                    <label htmlFor="pdp-review-author" className="field-label">
                      Tu nombre
                    </label>
                    <input
                      id="pdp-review-author"
                      type="text"
                      className="field-input"
                      placeholder="Ej. Luis Paredes"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.currentTarget.value)}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="pdp-review-rating" className="field-label">
                      Calificación
                    </label>
                    <select
                      id="pdp-review-rating"
                      className="field-select"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.currentTarget.value))}
                    >
                      <option value={5}>5 estrellas</option>
                      <option value={4}>4 estrellas</option>
                      <option value={3}>3 estrellas</option>
                      <option value={2}>2 estrellas</option>
                      <option value={1}>1 estrella</option>
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="pdp-review-comment" className="field-label">
                    Comentario
                  </label>
                  <textarea
                    id="pdp-review-comment"
                    rows={3}
                    className="field-input field-textarea"
                    placeholder="¿Qué te pareció la calidad o presentación en tienda?"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.currentTarget.value)}
                  />
                </div>

                {reviewError && (
                  <p className="field-error" role="alert">
                    {reviewError}
                  </p>
                )}

                {reviewSuccess && (
                  <p className="ticket-status" role="status">
                    Reseña guardada en este navegador.
                  </p>
                )}

                <button type="submit" className="button button-ghost">
                  Guardar reseña
                </button>
              </form>
            </section>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <ProductCarousel
            embedded
            sectionClassName="pdp-related"
            headingId="pdp-related-heading"
            title="También te puede interesar"
            subtitle="Productos complementarios recomendados para tu lista de estudios."
            products={relatedProducts}
            favoriteIds={favoriteIds}
            autoPlayIntervalMs={4400}
            onToggleLike={onToggleLike}
            onSelectProduct={onSelectProduct}
            onAddToCart={onQuickAddRelated}
          />
        )}
      </div>

      {/* Barra fija inferior en móvil para agregar rápido al pedido */}
      {!isCartOpen && (
        <div className="pdp-sticky-bar" role="region" aria-label="Compra rápida del producto">
          <ProductImage
            src={product.image}
            alt=""
            fallbackLabel=""
            showSkeleton={false}
            className="pdp-sticky-thumb"
            width={44}
            height={44}
          />
          <div className="pdp-sticky-meta">
            <strong>{product.name}</strong>
            <span>{formatPrice(unitPrice * quantity)}</span>
          </div>
          <button
            type="button"
            className="button button-primary pdp-sticky-btn"
            onClick={handleAdd}
            disabled={soldOut}
          >
            {soldOut ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      )}
    </div>
  );
}
