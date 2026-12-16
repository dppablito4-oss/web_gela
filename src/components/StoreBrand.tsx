import type { MouseEvent } from 'react';
import { STOREFRONT } from '../data/storefront';

interface StoreBrandProps {
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function StoreBrand({ onClick }: StoreBrandProps) {
  return (
    <a className="brand" href="#inicio" onClick={onClick}>
      <img
        className="brand-mark"
        src={`${import.meta.env.BASE_URL}copias-gela.svg`}
        alt=""
        width={42}
        height={42}
      />
      <span>{STOREFRONT.name}</span>
    </a>
  );
}
