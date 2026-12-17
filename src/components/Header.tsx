import { useLayoutEffect, useRef } from 'react';
import { useScrollSpy } from '../hooks/useScrollSpy';
import type { ThemeMode } from '../hooks/useTheme';
import type { CategoryId, Product } from '../types/product';
import { SearchAutocomplete } from './SearchAutocomplete';
import { StoreBrand } from './StoreBrand';
import { StoreIcon } from './StoreIcon';

export interface ScrollSpyLink {
  id: string;
  label: string;
}

export const SCROLLSPY_LINKS: ScrollSpyLink[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'destacados', label: 'Destacados' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'servicios', label: 'UNHEVAL' },
  { id: 'faq', label: 'Preguntas' },
  { id: 'visitanos', label: 'Visítanos' },
];

interface HeaderProps {
  search: string;
  products: Product[];
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
  onNavigateSection: (sectionId: string) => void;
  sectionLinks: ScrollSpyLink[];
  isProductDetail: boolean;
  cartCount: number;
  onOpenCart: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({
  search,
  products,
  onSearchChange,
  onSearchSubmit,
  onSelectProduct,
  onSelectCategory,
  onNavigateSection,
  sectionLinks,
  isProductDetail,
  cartCount,
  onOpenCart,
  theme,
  onToggleTheme,
}: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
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
        <StoreBrand onClick={(e) => handleNavClick(e, 'inicio')} />

        <SearchAutocomplete
          value={search}
          products={products}
          onChange={onSearchChange}
          onSubmit={onSearchSubmit}
          onSelectProduct={onSelectProduct}
          onSelectCategory={onSelectCategory}
        />

        <div className="header-actions">
          <button
            className="header-cart-trigger"
            type="button"
            aria-label={`Abrir pedido (${cartCount} ${cartCount === 1 ? 'artículo' : 'artículos'})`}
            title="Ver mi pedido"
            onClick={onOpenCart}
          >
            <StoreIcon name="cart" size={18} />
            {cartCount > 0 && (
              <span className="header-cart-badge" aria-hidden="true">
                {cartCount}
              </span>
            )}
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

      <nav className="scrollspy-bar" aria-label="Navegación de secciones">
        <div className="container scrollspy-inner">
          {sectionLinks.map((item) => {
            const isActive = !isProductDetail && activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`scrollspy-link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => handleNavClick(e, item.id)}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
