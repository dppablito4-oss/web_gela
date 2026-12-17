import { lazy } from 'react';

export const REVEAL_DEFERRED_EVENT = 'copias:reveal-deferred';
export const DEFERRED_SECTION_IDS = ['servicios', 'faq', 'visitanos'] as const;

const loadServices = () => import('./ServicesSection');
const loadFaq = () => import('./FaqSection');
const loadVisit = () => import('./VisitSection');

export const LazyServicesSection = lazy(() =>
  loadServices().then((module) => ({ default: module.ServicesSection })),
);
export const LazyFaqSection = lazy(() =>
  loadFaq().then((module) => ({ default: module.FaqSection })),
);
export const LazyVisitSection = lazy(() =>
  loadVisit().then((module) => ({ default: module.VisitSection })),
);

export function isDeferredSectionId(id: string): boolean {
  return (DEFERRED_SECTION_IDS as readonly string[]).includes(id);
}

/**
 * Descarga y monta todos los bloques diferidos. Se usa antes de saltar a un ancla
 * para que el scroll llegue a su destino final sin desplazamientos de layout.
 */
export async function revealDeferredSections(): Promise<void> {
  window.dispatchEvent(new Event(REVEAL_DEFERRED_EVENT));
  await Promise.all([loadServices(), loadFaq(), loadVisit()]);

  await new Promise<void>((resolve) => {
    let frames = 0;
    const check = () => {
      const allMounted = DEFERRED_SECTION_IDS.every(
        (id) => document.getElementById(id)?.tagName === 'SECTION',
      );
      if (allMounted || frames >= 40) {
        resolve();
        return;
      }
      frames += 1;
      window.requestAnimationFrame(check);
    };
    window.requestAnimationFrame(check);
  });

  window.dispatchEvent(new Event('scroll'));
}
