import { Star } from 'lucide-react';
import { ICON_STROKE_WIDTH } from './StoreIcon';

interface RatingStarsProps {
  rating?: number;
  reviewCount?: number;
  showCount?: boolean;
  size?: number;
}

export function RatingStars({
  rating,
  reviewCount,
  showCount = true,
  size = 15,
}: RatingStarsProps) {
  if (
    rating === undefined ||
    !Number.isFinite(rating) ||
    rating <= 0 ||
    (showCount && (reviewCount === undefined || reviewCount <= 0))
  ) {
    return null;
  }

  const clamped = Math.max(0, Math.min(5, rating));
  const roundedLabel = clamped.toFixed(1);
  const ariaLabel = reviewCount
    ? `Calificación ${roundedLabel} de 5 basada en ${reviewCount} ${reviewCount === 1 ? 'valoración' : 'valoraciones'}`
    : `Calificación ${roundedLabel} de 5`;

  return (
    <div className="rating-stars" role="img" aria-label={ariaLabel}>
      <span className="rating-stars-icons" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          const fillRatio = Math.max(0, Math.min(1, clamped - index));
          const pct = Math.round(fillRatio * 100);
          return (
            <span
              key={index}
              className="rating-star-slot"
              style={{ width: size, height: size }}
            >
              <Star
                size={size}
                strokeWidth={ICON_STROKE_WIDTH}
                className="rating-star-base"
              />
              {pct > 0 && (
                <span className="rating-star-fill-clip" style={{ width: `${pct}%` }}>
                  <Star
                    size={size}
                    strokeWidth={ICON_STROKE_WIDTH}
                    fill="currentColor"
                    className="rating-star-filled"
                  />
                </span>
              )}
            </span>
          );
        })}
      </span>
      <span className="rating-value" aria-hidden="true">{roundedLabel}</span>
      {showCount && reviewCount !== undefined && (
        <span className="rating-count" aria-hidden="true">({reviewCount})</span>
      )}
    </div>
  );
}
