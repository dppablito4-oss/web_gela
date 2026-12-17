import { Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { REVEAL_DEFERRED_EVENT } from './deferredBlocks';

interface DeferredSectionProps {
  /** Se conserva en el placeholder para que los enlaces de ancla y el scrollspy sigan funcionando. */
  id: string;
  skeleton: ReactNode;
  children: ReactNode;
}

/**
 * Monta su contenido (un componente `lazy`) cuando se acerca al viewport
 * (`rootMargin` generoso) o cuando una navegación por ancla lo solicita.
 */
export function DeferredSection({ id, skeleton, children }: DeferredSectionProps) {
  const [isActive, setIsActive] = useState(false);
  const placeholderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isActive) return;
    const activate = () => setIsActive(true);

    window.addEventListener(REVEAL_DEFERRED_EVENT, activate);
    let observer: IntersectionObserver | undefined;
    const node = placeholderRef.current;

    if (typeof IntersectionObserver === 'undefined' || !node) {
      activate();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) activate();
        },
        { rootMargin: '600px 0px' },
      );
      observer.observe(node);
    }

    return () => {
      window.removeEventListener(REVEAL_DEFERRED_EVENT, activate);
      observer?.disconnect();
    };
  }, [isActive]);

  const placeholder = (
    <div id={id} className="deferred-placeholder" aria-busy="true" ref={placeholderRef}>
      {skeleton}
    </div>
  );

  if (!isActive) return placeholder;

  return (
    <Suspense
      fallback={
        <div id={id} className="deferred-placeholder" aria-busy="true">
          {skeleton}
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
