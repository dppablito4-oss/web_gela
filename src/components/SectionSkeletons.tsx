function Line({ className }: { className: string }) {
  return <span className={`skeleton-line shimmer-surface ${className}`} />;
}

/** Silueta de ServicesSection: texto + tarjetas de servicio a la izquierda, hoja de exámenes a la derecha. */
export function ServicesSkeleton() {
  return (
    <div className="section-skeleton section-skeleton-services" aria-hidden="true">
      <div className="container section-skeleton-grid">
        <div className="section-skeleton-col">
          <Line className="skeleton-line-title" />
          <Line className="skeleton-line-lg" />
          <div className="section-skeleton-card shimmer-surface" />
          <div className="section-skeleton-card shimmer-surface" />
        </div>
        <div className="section-skeleton-panel shimmer-surface" />
      </div>
    </div>
  );
}

/** Silueta de FaqSection: introducción y lista de preguntas. */
export function FaqSkeleton() {
  return (
    <div className="section-skeleton section-skeleton-faq" aria-hidden="true">
      <div className="container section-skeleton-grid">
        <div className="section-skeleton-col">
          <Line className="skeleton-line-title" />
          <Line className="skeleton-line-lg" />
          <Line className="skeleton-line-sm" />
        </div>
        <div className="section-skeleton-col">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="section-skeleton-row shimmer-surface" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Silueta de VisitSection: pasos de recojo y panel de atención. */
export function VisitSkeleton() {
  return (
    <div className="section-skeleton section-skeleton-visit" aria-hidden="true">
      <div className="container section-skeleton-grid">
        <div className="section-skeleton-col">
          <Line className="skeleton-line-title" />
          <Line className="skeleton-line-sm" />
          <div className="section-skeleton-row shimmer-surface" />
          <div className="section-skeleton-row shimmer-surface" />
          <div className="section-skeleton-row shimmer-surface" />
        </div>
        <div className="section-skeleton-panel shimmer-surface" />
      </div>
    </div>
  );
}
