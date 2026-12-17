import { useEffect, useRef, useState } from 'react';

export function useScrollSpy(sectionIds: string[], enabled: boolean): string {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? 'inicio');
  const idsKey = sectionIds.join('|');
  const headerOffsetRef = useRef(108);

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) {
      return;
    }

    const updateHeaderOffset = () => {
      headerOffsetRef.current =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--store-header-height'),
        ) || 108;
    };

    const computeActive = () => {
      const scrollY = window.scrollY;
      if (scrollY < 140) {
        setActiveId(sectionIds[0] ?? 'inicio');
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveId(sectionIds[sectionIds.length - 1]);
        return;
      }

      const anchorLine = headerOffsetRef.current + 48;

      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorLine) {
          current = id;
        }
      }
      setActiveId(current);
    };

    let rafId = 0;
    const scheduleCompute = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        computeActive();
      });
    };

    const onResize = () => {
      updateHeaderOffset();
      scheduleCompute();
    };

    updateHeaderOffset();
    computeActive();

    const observer = new IntersectionObserver(scheduleCompute, {
      rootMargin: '-18% 0px -55% 0px',
      threshold: [0, 0.2, 0.5],
    });

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    window.addEventListener('scroll', scheduleCompute, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', onResize);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [enabled, idsKey]);

  return activeId;
}
