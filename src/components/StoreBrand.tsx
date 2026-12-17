import type { MouseEvent } from 'react';
import colorLogo from '../../assest/logo-gela.svg?no-inline';
import darkLogo from '../../assest/logo-gela-monochrome-dark.svg?no-inline';
import lightLogo from '../../assest/logo-gela-monochrome-light.svg?no-inline';
import { STOREFRONT } from '../data/storefront';

const LOGOS = { color: colorLogo, dark: darkLogo, light: lightLogo };

interface StoreBrandProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  tone?: keyof typeof LOGOS;
}

export function StoreBrand({ onClick, tone = 'color' }: StoreBrandProps) {
  return (
    <a className="brand" href="#inicio" onClick={onClick}>
      <img
        className="brand-mark"
        src={LOGOS[tone]}
        alt=""
        width={308}
        height={270}
      />
      <span>{STOREFRONT.name}</span>
    </a>
  );
}
