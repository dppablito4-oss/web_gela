import { createElement, useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

type RevealTag = 'div' | 'li' | 'section' | 'article' | 'p' | 'header';

interface RevealProps {
  as?: RevealTag;
  /** Posición entre hermanos: cada paso retrasa la entrada 80 ms (máximo 6 pasos). */
  index?: number;
  className?: string;
  children: ReactNode;
}

const MAX_STAGGER_STEPS = 6;

/**
 * Aparece con fade-in y desplazamiento vertical de 24 px al entrar al viewport.
 * Se dispara una sola vez. Con `prefers-reduced-motion: reduce` el CSS lo deja visible.
 */
export function Reveal({ as = 'div', index = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [isRevealed, setIsRevealed] = useState(
    () => typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    const node = ref.current;
    if (isRevealed || !node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isRevealed]);

  const style = {
    '--reveal-index': Math.min(Math.max(index, 0), MAX_STAGGER_STEPS),
  } as CSSProperties;

  return createElement(
    as,
    {
      ref,
      style,
      className: ['reveal', isRevealed ? 'is-revealed' : '', className ?? '']
        .filter(Boolean)
        .join(' '),
    },
    children,
  );
}
