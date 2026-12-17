import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import type { Category, CategoryId, Product } from '../types/product';
import { normalizeText } from '../utils/filterProducts';
import { formatPrice } from '../utils/formatPrice';
import { StoreIcon } from './StoreIcon';

const RECENT_SEARCHES_KEY = 'copias-gela-recent-searches-v1';
const DEFAULT_RECENT_SEARCHES = ['Cuaderno espiral', 'Papel bond A4', 'Mochila'];

interface SearchAutocompleteProps {
  value: string;
  products: Product[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

type SuggestionOption =
  | { kind: 'recent'; key: string; term: string }
  | { kind: 'category'; key: string; category: Category }
  | { kind: 'product'; key: string; product: Product }
  | { kind: 'all'; key: string; query: string };

function readRecentSearches(): string[] {
  if (typeof window === 'undefined') return DEFAULT_RECENT_SEARCHES;
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (raw === null) return DEFAULT_RECENT_SEARCHES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return DEFAULT_RECENT_SEARCHES;
  }
}

function HighlightedMatch({ text, query }: { text: string; query: string }) {
  const cleanTerms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (cleanTerms.length === 0) return <>{text}</>;

  // Mapea cada carácter normalizado al índice en la cadena original para resaltar palabras con o sin tildes
  let normalized = '';
  const origIndices: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const decomposed = text[i]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    for (let j = 0; j < decomposed.length; j += 1) {
      normalized += decomposed[j];
      origIndices.push(i);
    }
  }

  const matchedFlags = new Array<boolean>(text.length).fill(false);
  for (const term of cleanTerms) {
    const candidates = [term];
    if (term.length >= 4 && term.endsWith('z')) {
      candidates.push(`${term.slice(0, -1)}ces`);
    }
    if (term.length >= 4 && term.endsWith('es')) {
      candidates.push(term.slice(0, -2), `${term.slice(0, -2)}z`);
    } else if (term.length >= 4 && term.endsWith('s')) {
      candidates.push(term.slice(0, -1));
    }

    let matchedAny = false;
    for (const candidate of candidates) {
      let startAt = 0;
      while (startAt < normalized.length) {
        const idx = normalized.indexOf(candidate, startAt);
        if (idx === -1) break;
        matchedAny = true;
        for (let k = idx; k < idx + candidate.length; k += 1) {
          const origIdx = origIndices[k];
          if (origIdx !== undefined) {
            matchedFlags[origIdx] = true;
          }
        }
        startAt = idx + candidate.length;
      }
      if (matchedAny) break;
    }
  }

  const segments: Array<{ text: string; match: boolean }> = [];
  for (let i = 0; i < text.length; i += 1) {
    const isMatch = matchedFlags[i];
    const last = segments[segments.length - 1];
    if (last && last.match === isMatch) {
      last.text += text[i];
    } else {
      segments.push({ text: text[i], match: isMatch });
    }
  }

  return (
    <>
      {segments.map((segment, index) =>
        segment.match ? <strong key={index}>{segment.text}</strong> : <span key={index}>{segment.text}</span>,
      )}
    </>
  );
}

export function SearchAutocomplete({
  value,
  products,
  onChange,
  onSubmit,
  onSelectProduct,
  onSelectCategory,
}: SearchAutocompleteProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(readRecentSearches);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(recentSearches));
    } catch {
      // Ignora si el navegador restringe localStorage
    }
  }, [recentSearches]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const normalizedClean = normalizeText(clean);
      const filtered = prev.filter((item) => normalizeText(item) !== normalizedClean);
      return [clean, ...filtered].slice(0, 6);
    });
  };

  const removeRecent = (term: string) => {
    setRecentSearches((prev) => prev.filter((item) => item !== term));
  };

  const trimmed = value.trim();
  const normalizedQuery = normalizeText(trimmed);

  const matchingCategories = useMemo(() => {
    if (!normalizedQuery) return [];
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return CATEGORIES.filter((cat) => {
      const hay = normalizeText(`${cat.label} ${cat.shortLabel} ${cat.description}`);
      return terms.every((t) => hay.includes(t));
    }).slice(0, 2);
  }, [normalizedQuery]);

  const matchingProducts = useMemo(() => {
    if (!normalizedQuery) return [];
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    return products
      .filter((product) => {
        const catLabel = CATEGORY_MAP[product.category]?.label ?? '';
        const hay = normalizeText(
          `${product.name} ${catLabel} ${product.shortDescription} ${product.tags.join(' ')}`,
        );
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 5);
  }, [normalizedQuery, products]);

  const options = useMemo<SuggestionOption[]>(() => {
    if (!normalizedQuery) {
      return recentSearches.map((term) => ({
        kind: 'recent' as const,
        key: `recent-${term}`,
        term,
      }));
    }

    const list: SuggestionOption[] = [
      ...matchingCategories.map((category) => ({
        kind: 'category' as const,
        key: `cat-${category.id}`,
        category,
      })),
      ...matchingProducts.map((product) => ({
        kind: 'product' as const,
        key: `prod-${product.id}`,
        product,
      })),
    ];
    list.push({
      kind: 'all',
      key: 'search-all',
      query: trimmed,
    });
    return list;
  }, [matchingCategories, matchingProducts, normalizedQuery, recentSearches, trimmed]);

  const chooseOption = (option: SuggestionOption) => {
    if (option.kind === 'recent') {
      onChange(option.term);
      recordSearch(option.term);
      setIsOpen(false);
      setActiveIndex(-1);
      onSubmit();
      return;
    }
    if (option.kind === 'category') {
      onChange('');
      setIsOpen(false);
      setActiveIndex(-1);
      onSelectCategory(option.category.id);
      return;
    }
    if (option.kind === 'product') {
      recordSearch(trimmed || option.product.name);
      setIsOpen(false);
      setActiveIndex(-1);
      onSelectProduct(option.product);
      return;
    }
    recordSearch(option.query);
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!isOpen || options.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && options[activeIndex]) {
      event.preventDefault();
      chooseOption(options[activeIndex]);
    }
  };

  const activeOptionId =
    isOpen && activeIndex >= 0 && options[activeIndex]
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  const showDropdown =
    isOpen && (normalizedQuery.length > 0 || recentSearches.length > 0);

  return (
    <div ref={wrapperRef} className="search-autocomplete">
      <form
        className="header-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          recordSearch(trimmed);
          setIsOpen(false);
          setActiveIndex(-1);
          onSubmit();
        }}
      >
        <button type="submit" aria-label="Buscar en el catálogo">
          <StoreIcon name="search" size={18} />
        </button>
        <input
          ref={inputRef}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={activeOptionId}
          aria-label="Buscar útiles, papel o carpetas"
          type="search"
          placeholder="Buscar útiles, papel, carpetas…"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            onChange(event.currentTarget.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
        />
        {trimmed.length > 0 && (
          <button
            type="button"
            className="search-clear-btn"
            aria-label="Limpiar búsqueda"
            onClick={() => {
              onChange('');
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
          >
            <StoreIcon name="close" size={15} />
          </button>
        )}
      </form>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={normalizedQuery ? 'Sugerencias de búsqueda' : 'Búsquedas recientes'}
          className="autocomplete-dropdown"
        >
          {!normalizedQuery ? (
            <div className="autocomplete-section">
              <div className="autocomplete-section-head">
                <span>Búsquedas recientes</span>
                <button
                  type="button"
                  className="autocomplete-clear-all"
                  onClick={() => setRecentSearches([])}
                >
                  Borrar
                </button>
              </div>
              <ul className="autocomplete-list">
                {options.map((option, idx) => {
                  if (option.kind !== 'recent') return null;
                  const isActive = idx === activeIndex;
                  return (
                    <li
                      key={option.key}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      className={`autocomplete-row${isActive ? ' is-active' : ''}`}
                    >
                      <button
                        type="button"
                        className="autocomplete-item-btn"
                        onClick={() => chooseOption(option)}
                      >
                        <span className="autocomplete-item-icon">
                          <StoreIcon name="clock" size={15} />
                        </span>
                        <span className="autocomplete-item-title">{option.term}</span>
                      </button>
                      <button
                        type="button"
                        className="autocomplete-remove-btn"
                        aria-label={`Quitar búsqueda reciente ${option.term}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeRecent(option.term);
                        }}
                      >
                        <StoreIcon name="close" size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="autocomplete-section">
              {matchingCategories.length === 0 && matchingProducts.length === 0 ? (
                <div className="autocomplete-empty">
                  Sin coincidencias exactas para “{trimmed}”.
                </div>
              ) : null}

              <ul className="autocomplete-list">
                {options.map((option, idx) => {
                  const isActive = idx === activeIndex;

                  if (option.kind === 'category') {
                    return (
                      <li
                        key={option.key}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        className={`autocomplete-row${isActive ? ' is-active' : ''}`}
                      >
                        <button
                          type="button"
                          className="autocomplete-item-btn"
                          onClick={() => chooseOption(option)}
                        >
                          <span className="autocomplete-item-icon">
                            <StoreIcon name={option.category.id} size={16} />
                          </span>
                          <span className="autocomplete-item-body">
                            <span className="autocomplete-item-title">
                              <HighlightedMatch text={option.category.label} query={trimmed} />
                            </span>
                            <small className="autocomplete-item-meta">Categoría del catálogo</small>
                          </span>
                        </button>
                      </li>
                    );
                  }

                  if (option.kind === 'product') {
                    const catLabel = CATEGORY_MAP[option.product.category]?.shortLabel ?? '';
                    return (
                      <li
                        key={option.key}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        className={`autocomplete-row${isActive ? ' is-active' : ''}`}
                      >
                        <button
                          type="button"
                          className="autocomplete-item-btn"
                          onClick={() => chooseOption(option)}
                        >
                          <img
                            src={option.product.image}
                            alt=""
                            className="autocomplete-thumb"
                            width={38}
                            height={44}
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="autocomplete-item-body">
                            <span className="autocomplete-item-title">
                              <HighlightedMatch text={option.product.name} query={trimmed} />
                            </span>
                            <small className="autocomplete-item-meta">
                              {catLabel} · {formatPrice(option.product.price)}
                              {!option.product.inStock ? ' · Agotado' : ''}
                            </small>
                          </span>
                        </button>
                      </li>
                    );
                  }

                  if (option.kind === 'all') {
                    return (
                      <li
                        key={option.key}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        className={`autocomplete-row autocomplete-row-footer${isActive ? ' is-active' : ''}`}
                      >
                        <button
                          type="button"
                          className="autocomplete-item-btn"
                          onClick={() => chooseOption(option)}
                        >
                          <span className="autocomplete-item-icon">
                            <StoreIcon name="search" size={15} />
                          </span>
                          <span className="autocomplete-item-title">
                            Ver todos los resultados para “<strong>{option.query}</strong>”
                          </span>
                        </button>
                      </li>
                    );
                  }

                  return null;
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
