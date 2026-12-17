import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StoreIcon } from './StoreIcon';

interface PullToRefreshProps {
  onRefresh: () => void;
  children: ReactNode;
}

const TRIGGER_THRESHOLD = 62;
const MAX_PULL = 88;

export function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startYRef = useRef<number | null>(null);
  const pullingRef = useRef(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const refreshTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  const triggerRefresh = useCallback(() => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setPullDistance(58);
    setStatusNote('');

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 220 : 850;

    if (refreshTimerRef.current !== null) window.clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = window.setTimeout(() => {
      onRefresh();
      setIsRefreshing(false);
      setPullDistance(0);
      setStatusNote('Stock del catálogo verificado al día.');

      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = window.setTimeout(() => setStatusNote(''), 3200);
    }, duration);
  }, [isRefreshing, onRefresh]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (isRefreshing) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Permite activar pull-to-refresh cuando el inicio del listado está visible en pantalla
    if (rect.top >= -24 || window.scrollY <= 30) {
      startYRef.current = event.touches[0].clientY;
      pullingRef.current = true;
    }
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!pullingRef.current || startYRef.current === null || isRefreshing) return;
    const delta = event.touches[0].clientY - startYRef.current;
    if (delta > 0) {
      const damped = Math.min(MAX_PULL, delta * 0.58);
      setPullDistance(damped);
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (!pullingRef.current) return;
    pullingRef.current = false;
    startYRef.current = null;
    if (pullDistance >= TRIGGER_THRESHOLD) {
      triggerRefresh();
    } else {
      setPullDistance(0);
    }
  };

  const handleHandlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (isRefreshing || (event.target as HTMLElement).closest('button')) return;
    startYRef.current = event.clientY;
    pullingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleHandlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pullingRef.current || startYRef.current === null || isRefreshing) return;
    const delta = event.clientY - startYRef.current;
    if (delta > 0) {
      setPullDistance(Math.min(MAX_PULL, delta * 0.72));
    } else {
      setPullDistance(0);
    }
  };

  const handleHandlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pullingRef.current) return;
    pullingRef.current = false;
    startYRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (pullDistance >= TRIGGER_THRESHOLD) {
      triggerRefresh();
    } else {
      setPullDistance(0);
    }
  };

  const progress = Math.min(1, pullDistance / TRIGGER_THRESHOLD);
  const loaderVisible = isRefreshing || pullDistance > 4;

  return (
    <div
      ref={containerRef}
      className="ptr-container"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      <div
        className="ptr-handle"
        onPointerDown={handleHandlePointerDown}
        onPointerMove={handleHandlePointerMove}
        onPointerUp={handleHandlePointerUp}
        onPointerCancel={handleHandlePointerUp}
      >
        <span className="ptr-hint">
          {statusNote || 'Desliza hacia abajo o pulsa actualizar para revisar stock'}
        </span>
        <button
          type="button"
          className={`ptr-trigger-btn${isRefreshing ? ' is-spinning' : ''}`}
          onClick={triggerRefresh}
          disabled={isRefreshing}
          aria-label="Actualizar catálogo ahora"
        >
          <StoreIcon name="refresh" size={14} />
          <span>{isRefreshing ? 'Actualizando…' : 'Actualizar'}</span>
        </button>
      </div>

      <div
        className={`ptr-loader-slot${loaderVisible ? ' is-visible' : ''}${isRefreshing ? ' is-refreshing' : ''}`}
        style={{
          height: loaderVisible ? `${Math.max(46, Math.round(pullDistance))}px` : '0px',
        }}
        role="status"
        aria-live="polite"
      >
        <div className="ptr-loader-pill">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            className="ptr-orbital-svg"
            style={{
              transform: isRefreshing ? undefined : `rotate(${Math.round(progress * 270)}deg)`,
            }}
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.22"
              strokeWidth="2.5"
            />
            <path
              d="M12 3a9 9 0 0 1 9 9"
              fill="none"
              stroke="var(--accent-text)"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
          <span>
            {isRefreshing
              ? 'Actualizando catálogo…'
              : pullDistance >= TRIGGER_THRESHOLD
                ? 'Suelta para actualizar'
                : 'Sigue deslizando…'}
          </span>
        </div>
      </div>

      {children}
    </div>
  );
}
