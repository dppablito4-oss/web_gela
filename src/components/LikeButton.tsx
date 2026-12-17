import { useEffect, useRef, useState } from 'react';
import { StoreIcon } from './StoreIcon';

interface LikeButtonProps {
  productName: string;
  isLiked: boolean;
  onToggle: () => void;
  size?: 'card' | 'pdp';
}

const PARTICLE_VECTORS = [
  { x: '0px', y: '-22px', delay: '0ms' },
  { x: '16px', y: '-16px', delay: '20ms' },
  { x: '22px', y: '0px', delay: '10ms' },
  { x: '16px', y: '16px', delay: '30ms' },
  { x: '0px', y: '22px', delay: '15ms' },
  { x: '-16px', y: '16px', delay: '25ms' },
  { x: '-22px', y: '0px', delay: '10ms' },
  { x: '-16px', y: '-16px', delay: '20ms' },
] as const;

export function LikeButton({
  productName,
  isLiked,
  onToggle,
  size = 'card',
}: LikeButtonProps) {
  const [burstKey, setBurstKey] = useState(0);
  const [animating, setAnimating] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    const nextLiked = !isLiked;
    onToggle();

    if (nextLiked) {
      setBurstKey((prev) => prev + 1);
      setAnimating(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setAnimating(false), 540);
    } else {
      setAnimating(false);
    }
  };

  return (
    <button
      type="button"
      className={`like-btn like-btn-${size}${isLiked ? ' is-liked' : ''}${animating ? ' is-bouncing' : ''}`}
      onClick={handleClick}
      aria-pressed={isLiked}
      aria-label={
        isLiked
          ? `Quitar ${productName} de guardados`
          : `Guardar ${productName} en este navegador`
      }
      title={isLiked ? 'Guardado en este navegador' : 'Guardar en favoritos'}
    >
      <span className="like-btn-heart">
        <StoreIcon name="heart" size={size === 'pdp' ? 20 : 18} filled={isLiked} />
      </span>
      {size === 'pdp' && <span>{isLiked ? 'Guardado' : 'Guardar'}</span>}

      {animating && burstKey > 0 && (
        <span key={burstKey} className="like-particles" aria-hidden="true">
          {PARTICLE_VECTORS.map((vec, idx) => (
            <span
              key={idx}
              className="like-particle"
              style={
                {
                  '--px': vec.x,
                  '--py': vec.y,
                  '--pdelay': vec.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </span>
      )}
    </button>
  );
}
