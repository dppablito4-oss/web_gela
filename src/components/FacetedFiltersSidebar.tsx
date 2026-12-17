import { useEffect, useRef, useState } from 'react';
import { CATEGORY_MAP } from '../data/categories';
import type { ColorVariant, FilterState } from '../types/product';
import { isLightColorHex } from '../utils/colorContrast';
import { formatPrice } from '../utils/formatPrice';
import { lockPageScroll } from '../utils/scrollLock';
import { StoreIcon } from './StoreIcon';

interface FacetedFiltersSidebarProps {
  id?: string;
  filters: FilterState;
  resultsCount: number;
  activeFacetCount: number;
  isMobileOpen: boolean;
  sizeFacets: string[];
  colorFacets: ColorVariant[];
  priceCeiling: number;
  onCloseMobile: () => void;
  onToggleSize: (size: string) => void;
  onToggleColor: (colorId: string) => void;
  onMaxPriceChange: (maxPrice: number | null) => void;
  onReset: () => void;
}

export function FacetedFiltersSidebar({
  id = 'catalog-facets-drawer',
  filters,
  resultsCount,
  activeFacetCount,
  isMobileOpen,
  sizeFacets,
  colorFacets,
  priceCeiling,
  onCloseMobile,
  onToggleSize,
  onToggleColor,
  onMaxPriceChange,
  onReset,
}: FacetedFiltersSidebarProps) {
  const asideRef = useRef<HTMLElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const onCloseMobileRef = useRef(onCloseMobile);
  onCloseMobileRef.current = onCloseMobile;
  const [openGroups, setOpenGroups] = useState({
    size: true,
    color: true,
    price: true,
  });

  useEffect(() => {
    if (filters.maxPrice !== null && filters.maxPrice > priceCeiling) {
      onMaxPriceChange(null);
    }
  }, [filters.maxPrice, onMaxPriceChange, priceCeiling]);

  useEffect(() => {
    if (!isMobileOpen) return;

    const trigger = document.activeElement;
    const releaseScrollLock = lockPageScroll(asideRef.current);
    mobileCloseRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseMobileRef.current();
      }
    };

    const desktopMq = window.matchMedia?.('(min-width: 1024px)');
    const handleDesktopMatch = (event: MediaQueryListEvent) => {
      if (event.matches) onCloseMobileRef.current();
    };

    window.addEventListener('keydown', handleKeyDown);
    desktopMq?.addEventListener('change', handleDesktopMatch);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      desktopMq?.removeEventListener('change', handleDesktopMatch);
      releaseScrollLock();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [isMobileOpen]);

  const toggleGroup = (group: 'size' | 'color' | 'price') => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const sliderPrice = Math.min(filters.maxPrice ?? priceCeiling, priceCeiling);
  const priceProgress = priceCeiling > 0 ? (sliderPrice / priceCeiling) * 100 : 100;

  return (
    <>
      {isMobileOpen && (
        <div
          className="facets-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}

      <aside
        ref={asideRef}
        id={id}
        role={isMobileOpen ? 'dialog' : undefined}
        aria-modal={isMobileOpen ? true : undefined}
        className={`facets-sidebar${isMobileOpen ? ' is-mobile-open' : ''}`}
        aria-label="Filtros facetados del catálogo"
        onKeyDown={(event) => {
          if (!isMobileOpen || !mobileCloseRef.current?.getClientRects().length) return;
          if (event.key !== 'Tab') return;
          const controls = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not([disabled]), input:not([disabled])',
            ),
          ).filter((element) => element.getClientRects().length > 0);
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div className="facets-head">
          <div className="facets-title-wrap">
            <StoreIcon name="sliders" size={17} />
            <h3>Filtros</h3>
            {activeFacetCount > 0 && (
              <span className="facets-count-badge">{activeFacetCount}</span>
            )}
          </div>

          <div className="facets-head-actions">
            {activeFacetCount > 0 && (
              <button
                type="button"
                className="facets-clear-btn"
                onClick={onReset}
              >
                Limpiar
              </button>
            )}
            <button
              ref={mobileCloseRef}
              type="button"
              className="dialog-close facets-mobile-close"
              onClick={onCloseMobile}
              aria-label="Cerrar panel de filtros"
            >
              <StoreIcon name="close" size={18} />
            </button>
          </div>
        </div>

        {/* Grupo 1: Tamaño y formato */}
        <div className="facet-group" hidden={sizeFacets.length === 0}>
          <button
            type="button"
            className="facet-group-trigger"
            aria-expanded={openGroups.size}
            aria-controls="facet-panel-size"
            onClick={() => toggleGroup('size')}
          >
            <span>Tamaño y formato</span>
            <StoreIcon
              name="chevronDown"
              size={16}
              className={`facet-chevron${openGroups.size ? ' is-open' : ''}`}
            />
          </button>

          {openGroups.size && (
            <div id="facet-panel-size" className="facet-group-panel">
              <div className="facet-size-list" role="group" aria-label="Filtrar por tamaño o formato">
                {sizeFacets.map((size) => {
                  const selected = filters.selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      type="button"
                      className={`facet-size-chip${selected ? ' is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => onToggleSize(size)}
                    >
                      {selected && <StoreIcon name="check" size={13} />}
                      <span>{size}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Grupo 2: Muestras de color */}
        <div className="facet-group" hidden={colorFacets.length === 0}>
          <button
            type="button"
            className="facet-group-trigger"
            aria-expanded={openGroups.color}
            aria-controls="facet-panel-color"
            onClick={() => toggleGroup('color')}
          >
            <span>Color disponible</span>
            <StoreIcon
              name="chevronDown"
              size={16}
              className={`facet-chevron${openGroups.color ? ' is-open' : ''}`}
            />
          </button>

          {openGroups.color && (
            <div id="facet-panel-color" className="facet-group-panel">
              <div className="facet-swatches-grid" role="group" aria-label="Filtrar por color">
                {colorFacets.map((color) => {
                  const selected = filters.selectedColors.includes(color.id);
                  const darkCheck = isLightColorHex(color.hex);
                  return (
                    <button
                      key={color.id}
                      type="button"
                      className={`facet-swatch-btn${selected ? ' is-selected' : ''}`}
                      aria-pressed={selected}
                      aria-label={`Color ${color.name}`}
                      title={color.name}
                      onClick={() => onToggleColor(color.id)}
                    >
                      <span
                        className="facet-swatch-circle"
                        style={{
                          backgroundColor: color.hex,
                          color: darkCheck ? '#0b0b0c' : '#ffffff',
                        }}
                      >
                        {selected && <StoreIcon name="check" size={14} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Grupo 3: Slider rango de precio */}
        <div className="facet-group">
          <button
            type="button"
            className="facet-group-trigger"
            aria-expanded={openGroups.price}
            aria-controls="facet-panel-price"
            onClick={() => toggleGroup('price')}
          >
            <span>Precio máximo</span>
            <StoreIcon
              name="chevronDown"
              size={16}
              className={`facet-chevron${openGroups.price ? ' is-open' : ''}`}
            />
          </button>

          {openGroups.price && (
            <div id="facet-panel-price" className="facet-group-panel">
              <div className="facet-price-readout">
                <span>Desde {formatPrice(0)}</span>
                <strong>
                  {filters.maxPrice === null
                    ? 'Cualquier precio'
                    : `Hasta ${formatPrice(filters.maxPrice)}`}
                </strong>
              </div>

              <label htmlFor="facet-price-slider" className="sr-only">
                Precio máximo en soles
              </label>
              <input
                id="facet-price-slider"
                type="range"
                min={0}
                max={priceCeiling}
                step={0.5}
                value={sliderPrice}
                className="facet-range-slider"
                style={{ '--range-pct': `${priceProgress}%` } as React.CSSProperties}
                onChange={(event) => {
                  const value = event.currentTarget.valueAsNumber;
                  onMaxPriceChange(value >= priceCeiling ? null : value);
                }}
              />

              <div className="facet-price-bounds" aria-hidden="true">
                <span>{formatPrice(0)}</span>
                <span>{formatPrice(priceCeiling)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="facets-mobile-apply">
          <button
            type="button"
            className="button button-primary"
            style={{ width: '100%' }}
            onClick={onCloseMobile}
          >
            Ver {resultsCount} {resultsCount === 1 ? 'resultado' : 'resultados'}
          </button>
        </div>
      </aside>
    </>
  );
}

interface ActiveFilterChipsProps {
  filters: FilterState;
  colorFacets: ColorVariant[];
  onClearSearch: () => void;
  onClearCategory: () => void;
  onClearNew: () => void;
  onClearFavorites: () => void;
  onClearInStock: () => void;
  onRemoveSize: (size: string) => void;
  onRemoveColor: (colorId: string) => void;
  onResetPrice: () => void;
  onResetAll: () => void;
}

export function ActiveFilterChips({
  filters,
  colorFacets,
  onClearSearch,
  onClearCategory,
  onClearNew,
  onClearFavorites,
  onClearInStock,
  onRemoveSize,
  onRemoveColor,
  onResetPrice,
  onResetAll,
}: ActiveFilterChipsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const chips: Array<{
    key: string;
    label: string;
    swatchHex?: string;
    onRemove: () => void;
  }> = [];

  if (filters.search.trim()) {
    chips.push({
      key: 'search',
      label: `Búsqueda: “${filters.search.trim()}”`,
      onRemove: onClearSearch,
    });
  }

  if (filters.category !== 'all') {
    chips.push({
      key: 'category',
      label: `Categoría: ${CATEGORY_MAP[filters.category]?.shortLabel ?? filters.category}`,
      onRemove: onClearCategory,
    });
  }

  if (filters.onlyNew) {
    chips.push({
      key: 'only-new',
      label: 'Solo nuevos',
      onRemove: onClearNew,
    });
  }

  if (filters.onlyFavorites) {
    chips.push({
      key: 'only-fav',
      label: 'Solo guardados',
      onRemove: onClearFavorites,
    });
  }

  if (filters.onlyInStock) {
    chips.push({
      key: 'only-stock',
      label: 'Solo en stock',
      onRemove: onClearInStock,
    });
  }

  for (const size of filters.selectedSizes) {
    chips.push({
      key: `size-${size}`,
      label: `Tamaño: ${size}`,
      onRemove: () => onRemoveSize(size),
    });
  }

  for (const colorId of filters.selectedColors) {
    const color = colorFacets.find((c) => c.id === colorId);
    chips.push({
      key: `color-${colorId}`,
      label: `Color: ${color?.name ?? colorId}`,
      swatchHex: color?.hex,
      onRemove: () => onRemoveColor(colorId),
    });
  }

  if (filters.maxPrice !== null) {
    chips.push({
      key: 'max-price',
      label: `Hasta ${formatPrice(filters.maxPrice)}`,
      onRemove: onResetPrice,
    });
  }

  if (chips.length === 0) return null;

  const handleRemoveChip = (index: number, onRemove: () => void) => {
    onRemove();
    window.requestAnimationFrame(() => {
      const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>(
        'button.removable-filter-chip',
      );
      if (buttons && buttons.length > 0) {
        buttons[Math.min(index, buttons.length - 1)]?.focus({ preventScroll: true });
      } else {
        document.getElementById('catalog-heading')?.focus({ preventScroll: true });
      }
    });
  };

  return (
    <div
      ref={containerRef}
      className="active-filter-chips"
      role="group"
      aria-label="Filtros activos"
    >
      {chips.map((chip, index) => (
        <button
          key={chip.key}
          type="button"
          className="removable-filter-chip"
          onClick={() => handleRemoveChip(index, chip.onRemove)}
          aria-label={`Quitar filtro ${chip.label}`}
        >
          {chip.swatchHex && (
            <span
              className="inline-swatch"
              style={{ backgroundColor: chip.swatchHex }}
              aria-hidden="true"
            />
          )}
          <span>{chip.label}</span>
          <StoreIcon name="close" size={13} />
        </button>
      ))}

      {chips.length > 1 && (
        <button
          type="button"
          className="active-chips-clear"
          onClick={() => {
            onResetAll();
            window.requestAnimationFrame(() => {
              document.getElementById('catalog-heading')?.focus({ preventScroll: true });
            });
          }}
        >
          Limpiar todo
        </button>
      )}
    </div>
  );
}
