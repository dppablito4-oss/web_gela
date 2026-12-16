import { useId } from 'react';

interface RatingStarsProps {
  rating?: number;
  reviewCount?: number;
  showCount?: boolean;
  size?: number;
}

export function RatingStars({
  rating = 4.8,
  reviewCount,
  showCount = true,
  size = 15,
}: RatingStarsProps) {
  const uid = useId().replace(/[^\w-]/g, '');
  const clamped = Math.max(0, Math.min(5, rating));
  const roundedLabel = clamped.toFixed(1);
  const ariaLabel = reviewCount
    ? `Calificación ${roundedLabel} de 5 basada en ${reviewCount} ${reviewCount === 1 ? 'valoración' : 'valoraciones'}`
    : `Calificación ${roundedLabel} de 5`;

  return (
    <div className="rating-stars" aria-label={ariaLabel}>
      <span className="rating-stars-icons" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          const fillRatio = Math.max(0, Math.min(1, clamped - index));
          const gradId = `${uid}-star-${index}`;
          const pct = Math.round(fillRatio * 100);
          return (
            <svg
              key={index}
              width={size}
              height={size}
              viewBox="0 0 24 24"
              className="rating-star-svg"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset={`${pct}%`} stopColor="var(--star-fill)" />
                  <stop offset={`${pct}%`} stopColor="var(--star-empty)" />
                </linearGradient>
              </defs>
              <path
                d="M12 2.5l2.84 5.75 6.35.92-4.6 4.48 1.09 6.32L12 16.98l-5.68 2.99 1.09-6.32-4.6-4.48 6.35-.92L12 2.5Z"
                fill={`url(#${gradId})`}
              />
            </svg>
          );
        })}
      </span>
      <span className="rating-value">{roundedLabel}</span>
      {showCount && reviewCount !== undefined && (
        <span className="rating-count">({reviewCount})</span>
      )}
    </div>
  );
}
