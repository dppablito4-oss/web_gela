import { useLayoutEffect, useRef } from 'react';
import { STOREFRONT } from '../data/storefront';
import type { ThemeMode } from '../hooks/useTheme';
import { StoreIcon } from './StoreIcon';

interface HeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ search, onSearchChange, onSearchSubmit, theme, onToggleTheme }: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const root = document.documentElement;
    const measureHeader = () => {
      root.style.setProperty('--store-header-height', `${header.offsetHeight}px`);
    };
    measureHeader();
    const observer = new ResizeObserver(measureHeader);
    observer.observe(header);

    return () => {
      observer.disconnect();
      root.style.removeProperty('--store-header-height');
    };
  }, []);

  return (
    <header className="store-header" ref={headerRef}>
      <div className="container header-layout">
        <a className="brand" href="#inicio">
          <span className="brand-mark"><StoreIcon name="logo" size={23} /></span>
          <span>{STOREFRONT.name}</span>
        </a>
        <form className="header-search" role="search" onSubmit={(event) => {
          event.preventDefault();
          onSearchSubmit();
        }}>
          <button type="submit" aria-label="Buscar"><StoreIcon name="search" /></button>
          <input
            aria-label="Buscar productos"
            type="search"
            placeholder="Buscar productos…"
            value={search}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
          />
        </form>
        <button
          className="theme-toggle"
          type="button"
          aria-label="Modo oscuro"
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          onClick={onToggleTheme}
        >
          <StoreIcon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>
      </div>
      <div className="header-navigation">
        <nav className="container header-nav" aria-label="Navegación principal">
          <a href="#categorias">Categorías</a>
          <a href="#mas-vendidos">Los más vendidos</a>
          <a href="#catalogo">Catálogo</a>
        </nav>
      </div>
    </header>
  );
}
