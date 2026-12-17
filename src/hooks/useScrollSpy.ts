import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: string[], enabled: boolean): string {
  const [activeId, setActiveId] = useState(sectionIds[0] ?? 'inicio');
  const idsKey = sectionIds.join('|');

  useEffect(() => {
    if (!enabled || sectionIds.length === 0) {
      return;
    }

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

      const headerOffset =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue('--store-header-height'),
        ) || 108;
      const anchorLine = headerOffset + 48;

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

    computeActive();

    const observer = new IntersectionObserver(
      () => {
        computeActive();
      },
      {
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0, 0.2, 0.5],
      },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    window.addEventListener('scroll', computeActive, { passive: true });
    window.addEventListener('resize', computeActive, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', computeActive);
      window.removeEventListener('resize', computeActive);
    };
  }, [enabled, idsKey]);

  return activeId;
}
