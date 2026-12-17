import type { Product } from '../types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  favoriteIds: string[];
  onToggleLike: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, sourceElement?: HTMLElement | null) => void;
}

export function ProductGrid({
  products,
  favoriteIds,
  onToggleLike,
  onSelectProduct,
  onAddToCart,
}: ProductGridProps) {
  return (
    <ul className="product-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            isLiked={favoriteIds.includes(product.id)}
            mediaRatio="landscape"
            onToggleLike={onToggleLike}
            onSelectProduct={onSelectProduct}
            onAddToCart={onAddToCart}
          />
        </li>
      ))}
    </ul>
  );
}
