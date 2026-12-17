import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useScrollSpy } from '../hooks/useScrollSpy';
import type { ThemeMode } from '../hooks/useTheme';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

export interface ScrollSpyLink {
  id: string;
  label: string;
}

export const SCROLLSPY_LINKS: ScrollSpyLink[] = [
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'destacados', label: 'Destacados' },
  { id: 'servicios', label: 'UNHEVAL' },
  { id: 'faq', label: 'Preguntas' },
  { id: 'visitanos', label: 'Visítanos' },
];

interface HeaderProps {
  onNavigateSection: (sectionId: string) => void;
  sectionLinks: ScrollSpyLink[];
  isProductDetail: boolean;
  cartCount: number;
  cartBumpTick?: number;
  onOpenCart: () => void;
  isFiltersOpen: boolean;
  activeFiltersCount: number;
  filtersDrawerId: string;
  onToggleFilters: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  onNavigateSection,
  sectionLinks,
  isProductDetail,
  cartCount,
  cartBumpTick = 0,
  onOpenCart,
  isFiltersOpen,
  activeFiltersCount,
  filtersDrawerId,
  onToggleFilters,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [isCartBumping, setIsCartBumping] = useState(false);

  useEffect(() => {
    if (cartBumpTick <= 0) return;
    setIsCartBumping(false);
    let timeoutId = 0;
    const rafId = window.requestAnimationFrame(() => {
      setIsCartBumping(true);
      timeoutId = window.setTimeout(() => setIsCartBumping(false), 520);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [cartBumpTick]);
  const activeSectionId = useScrollSpy(
    sectionLinks.map(({ id }) => id),
    !isProductDetail,
  );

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
    event.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <header className="store-header" ref={headerRef}>
      <div className="container header-layout">
        <div className="header-start">
          <button
            type="button"
            className={`header-menu-trigger${isFiltersOpen ? ' is-open' : ''}`}
            aria-label={
              isFiltersOpen
                ? 'Cerrar menú de filtros y navegación'
                : `Abrir menú de filtros${activeFiltersCount > 0 ? ` (${activeFiltersCount} activos)` : ''}`
            }
            aria-expanded={isFiltersOpen}
            aria-controls={filtersDrawerId}
            title="Filtros y menú"
            onClick={onToggleFilters}
          >
            <StoreIcon name={isFiltersOpen ? 'close' : 'menu'} size={20} />
            {activeFiltersCount > 0 && (
              <span className="header-menu-badge" aria-hidden="true">
                {activeFiltersCount}
              </span>
            )}
          </button>

          <StoreBrand showSubtitle onClick={(e) => handleNavClick(e, 'inicio')} />
        </div>

        <nav className="header-nav" aria-label="Navegación principal">
          {sectionLinks.map((item) => {
            const isActive = !isProductDetail && activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`header-nav-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">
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

          <button
            className={`header-cart-trigger${isCartBumping ? ' is-bumping' : ''}`}
            type="button"
            aria-label={`Abrir carrito (${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'})`}
            title="Ver mi carrito"
            onClick={onOpenCart}
          >
            <StoreIcon name="shoppingBag" size={17} />
            <span className="header-cart-label">Carrito</span>
            <span className="header-cart-badge" aria-hidden="true">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
