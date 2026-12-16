import { useLayoutEffect, useRef } from 'react';
import type { ThemeMode } from '../hooks/useTheme';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

interface HeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onNavigateSection?: (sectionId: string) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Header({
  search,
  onSearchChange,
  onSearchSubmit,
  onNavigateSection,
  theme,
  onToggleTheme,
  cartCount,
  onOpenCart,
}: HeaderProps) {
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

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (!onNavigateSection) return;
    event.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <header className="store-header" ref={headerRef}>
      <div className="container header-layout">
        <StoreBrand onClick={(e) => handleNavClick(e, 'inicio')} />

        <nav className="header-nav" aria-label="Navegación principal">
          <a href="#catalogo" onClick={(e) => handleNavClick(e, 'catalogo')}>
            Catálogo
          </a>
          <a href="#servicios" onClick={(e) => handleNavClick(e, 'servicios')}>
            Servicios y UNHEVAL
          </a>
          <a href="#visitanos" onClick={(e) => handleNavClick(e, 'visitanos')}>
            Visítanos
          </a>
        </nav>

        <form
          className="header-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchSubmit();
          }}
        >
          <button type="submit" aria-label="Buscar en el catálogo">
            <StoreIcon name="search" size={18} />
          </button>
          <input
            aria-label="Buscar útiles, papel o carpetas"
            type="search"
            placeholder="Buscar útiles, papel, carpetas…"
            value={search}
            onChange={(event) => onSearchChange(event.currentTarget.value)}
          />
        </form>

        <div className="header-actions">
          <button
            type="button"
            className="cart-trigger"
            onClick={onOpenCart}
            aria-label={`Abrir mi pedido (${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'})`}
          >
            <StoreIcon name="cart" size={18} />
            <span>Pedido</span>
            <span className={`cart-badge${cartCount > 0 ? ' is-active' : ''}`} aria-hidden="true">
              {cartCount}
            </span>
          </button>

          <button
            className="theme-toggle"
            type="button"
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            onClick={onToggleTheme}
          >
            <StoreIcon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
