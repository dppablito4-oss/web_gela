import type { MouseEvent } from 'react';
import colorLogo from '../../assets/logo-gela.svg?no-inline';
import darkLogo from '../../assets/logo-gela-monochrome-dark.svg?no-inline';
import lightLogo from '../../assets/logo-gela-monochrome-light.svg?no-inline';
import { STOREFRONT } from '../data/storefront';

const LOGOS = { color: colorLogo, dark: darkLogo, light: lightLogo };

interface StoreBrandProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  tone?: keyof typeof LOGOS;
  showSubtitle?: boolean;
}

export function StoreBrand({
  onClick,
  tone = 'color',
  showSubtitle = false,
}: StoreBrandProps) {
  return (
    <a className="brand" href="#inicio" onClick={onClick}>
      <img
        className="brand-mark"
        src={LOGOS[tone]}
        alt=""
        width={308}
        height={270}
      />
      <span className="brand-text">
        <span className="brand-name">{STOREFRONT.name}</span>
        {showSubtitle && (
          <span className="brand-subtitle">Librería y Fotocopiadora</span>
        )}
      </span>
    </a>
  );
}
