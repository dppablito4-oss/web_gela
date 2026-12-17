import { useLayoutEffect, useRef } from 'react';
import type { Product } from '../types/product';
import { type CardMediaRatio, ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  favoriteIds: string[];
  onToggleLike: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

const MASONRY_ROW_UNIT = 4;

function getMasonryMediaRatio(index: number): CardMediaRatio {
  const slot = index % 6;
  if (slot === 1) return 'tall';
  if (slot === 2) return 'wide';
  return 'square';
}

export function ProductGrid({
  products,
  favoriteIds,
  onToggleLike,
  onSelectProduct,
  onAddToCart,
}: ProductGridProps) {
  const gridRef = useRef<HTMLUListElement | null>(null);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateSpans = () => {
      const items = Array.from(grid.children).filter(
        (node): node is HTMLLIElement => node instanceof HTMLLIElement,
      );

      for (const item of items) {
        const card = item.querySelector<HTMLElement>('.product-card');
        if (!card) continue;
        const padBottom = parseFloat(window.getComputedStyle(item).paddingBottom) || 0;
        const span = Math.max(1, Math.ceil((card.offsetHeight + padBottom) / MASONRY_ROW_UNIT));
        item.style.gridRowEnd = `span ${span}`;
      }
    };

    updateSpans();

    const observer = new ResizeObserver(updateSpans);
    observer.observe(grid);

    const cards = grid.querySelectorAll<HTMLElement>('.product-card');
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, [products]);

  const useVariedRatios = products.length > 2;

  return (
    <ul ref={gridRef} className="product-grid is-masonry">
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            isLiked={favoriteIds.includes(product.id)}
            mediaRatio={useVariedRatios ? getMasonryMediaRatio(index) : 'square'}
            onToggleLike={onToggleLike}
            onSelectProduct={onSelectProduct}
            onAddToCart={onAddToCart}
          />
        </li>
      ))}
    </ul>
  );
}
