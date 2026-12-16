import type { Product } from '../types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  searchQuery: string;
  onSelectProduct: (product: Product) => void;
  onResetFilters: () => void;
}

export function ProductGrid({
  products,
  searchQuery,
  onSelectProduct,
  onResetFilters,
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="empty-state" role="status">
        <h3 className="empty-state-title">No encontramos productos con esos filtros</h3>
        <p className="empty-state-text">
          {searchQuery
            ? `No hay coincidencias para “${searchQuery}”. Prueba con otra palabra (como cuaderno, bond, APU o lapicero) o restablece los filtros.`
            : 'Ajusta el rango de precio, la categoría o la disponibilidad para ver más artículos de la librería.'}
        </p>
        <button type="button" className="btn btn-primary" onClick={onResetFilters}>
          Restablecer filtros
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelectProduct={onSelectProduct}
        />
      ))}
    </div>
  );
}
