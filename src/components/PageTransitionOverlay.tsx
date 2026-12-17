import { STOREFRONT } from '../data/storefront';

export type PageTransitionPhase = 'idle' | 'in' | 'out';

interface PageTransitionOverlayProps {
  phase: PageTransitionPhase;
}

export function PageTransitionOverlay({ phase }: PageTransitionOverlayProps) {
  if (phase === 'idle') return null;

  return (
    <div
      className={`page-transition-panel is-${phase}`}
      aria-hidden="true"
    >
      <div className="page-transition-brand">
        <img
          src={`${import.meta.env.BASE_URL}copias-gela.svg`}
          alt=""
          width={36}
          height={36}
        />
        <span>{STOREFRONT.name}</span>
      </div>
    </div>
  );
}
