export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul
      className="product-grid product-grid-skeleton"
      aria-busy="true"
      aria-label="Cargando productos del catálogo"
    >
      {Array.from({ length: count }, (_, idx) => (
        <li key={idx} className="product-card skeleton-card" aria-hidden="true">
          <div className="skeleton-photo shimmer-surface" />
          <div className="skeleton-body">
            <span className="skeleton-line skeleton-line-xs shimmer-surface" />
            <span className="skeleton-line skeleton-line-lg shimmer-surface" />
            <span className="skeleton-line skeleton-line-sm shimmer-surface" />
            <div className="skeleton-bottom">
              <span className="skeleton-line skeleton-price shimmer-surface" />
              <span className="skeleton-pill shimmer-surface" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
