import { useEffect, useRef, useState } from 'react';

interface CountUpProps {
  from?: number;
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function CountUp({
  from = 0,
  to,
  prefix = '',
  suffix = '',
  duration = 1.5,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [value, setValue] = useState<number>(() => (prefersReducedMotion() ? to : from));

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(to);
      return;
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setValue(to);
      return;
    }

    let frameId = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((entry) => entry.isIntersecting)) return;
        started = true;
        observer.disconnect();

        const startTime = performance.now();
        const durationMs = Math.max(200, duration * 1000);
        const step = (now: number) => {
          const progress = Math.min(1, (now - startTime) / durationMs);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(from + (to - from) * eased));
          if (progress < 1) {
            frameId = window.requestAnimationFrame(step);
          }
        };
        frameId = window.requestAnimationFrame(step);
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [from, to, duration]);

  const finalText = `${prefix}${to}${suffix}`;
  const displayText = `${prefix}${value}${suffix}`;

  return (
    <span
      ref={ref}
      aria-label={finalText}
      style={{
        display: 'inline-block',
        minWidth: `${finalText.length}ch`,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}
