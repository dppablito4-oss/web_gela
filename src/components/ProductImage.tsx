import { useEffect, useRef, useState } from 'react';
import { StoreIcon } from './StoreIcon';

interface ProductImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
  eager?: boolean;
  showSkeleton?: boolean;
  width?: number;
  height?: number;
}

export function ProductImage({
  src,
  alt,
  fallbackLabel,
  className = 'product-image',
  eager = false,
  showSkeleton = true,
  width,
  height,
}: ProductImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(!src);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(!src);
    setLoaded(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  if (failed) {
    const isDecorative = alt.trim().length === 0;
    return (
      <div
        className="product-image-fallback"
        role={isDecorative ? undefined : 'img'}
        aria-label={isDecorative ? undefined : alt}
        aria-hidden={isDecorative ? 'true' : undefined}
      >
        <span className="fallback-icon" aria-hidden="true">
          <StoreIcon name="book" size={26} brand />
        </span>
        {fallbackLabel && <span className="fallback-caption">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <>
      {!loaded && showSkeleton && <span className="image-skeleton" aria-hidden="true" />}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={`${className}${loaded ? ' is-loaded' : ' is-loading'}`}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setFailed(true);
        }}
      />
    </>
  );
}
