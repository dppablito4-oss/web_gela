import lightLogo from '../../assest/logo-gela-monochrome-light.svg?no-inline';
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
          src={lightLogo}
          alt=""
          width={41}
          height={36}
        />
        <span>{STOREFRONT.name}</span>
      </div>
    </div>
  );
}
