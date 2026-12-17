import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORIES, CATEGORY_MAP } from '../data/categories';
import type { Category, CategoryId, Product } from '../types/product';
import {
  getSpanishTermCandidates,
  matchesProductSearch,
  normalizeText,
} from '../utils/filterProducts';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';
import { StoreIcon } from './StoreIcon';

const RECENT_SEARCHES_KEY = 'copias-gela-recent-searches-v1';

interface SearchAutocompleteProps {
  value: string;
  products: Product[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectCategory: (category: CategoryId) => void;
}

type SuggestionOption =
  | { kind: 'category'; key: string; category: Category }
  | { kind: 'product'; key: string; product: Product }
  | { kind: 'all'; key: string; query: string };

function readRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

function HighlightedMatch({ text, query }: { text: string; query: string }) {
  const cleanTerms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (cleanTerms.length === 0) return <>{text}</>;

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
    const candidates = getSpanishTermCandidates(term);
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
    const closeDropdown = () => {
      setIsOpen(false);
      setActiveIndex(-1);
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        closeDropdown();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('hashchange', closeDropdown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('hashchange', closeDropdown);
    };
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
      return terms.every((t) =>
        getSpanishTermCandidates(t).some((candidate) => hay.includes(candidate)),
      );
    }).slice(0, 2);
  }, [normalizedQuery]);

  const matchingProducts = useMemo(() => {
    if (!normalizedQuery) return [];
    return products
      .filter((product) => matchesProductSearch(product, normalizedQuery))
      .slice(0, 5);
  }, [normalizedQuery, products]);

  const options = useMemo<SuggestionOption[]>(() => {
    if (!normalizedQuery) return [];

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
  }, [matchingCategories, matchingProducts, normalizedQuery, trimmed]);

  const showRecentDropdown = isOpen && normalizedQuery.length === 0 && recentSearches.length > 0;
  const showSuggestionsListbox = isOpen && normalizedQuery.length > 0 && options.length > 0;
  const showDropdown = showRecentDropdown || showSuggestionsListbox;

  useEffect(() => {
    if (!showSuggestionsListbox || activeIndex < 0) return;
    document
      .getElementById(`${listboxId}-opt-${activeIndex}`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, listboxId, showSuggestionsListbox]);

  const chooseOption = (option: SuggestionOption) => {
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
      if (isOpen) event.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!showSuggestionsListbox) return;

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
    showSuggestionsListbox && activeIndex >= 0 && options[activeIndex]
      ? `${listboxId}-opt-${activeIndex}`
      : undefined;

  return (
    <div
      ref={wrapperRef}
      className="search-autocomplete"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false);
          setActiveIndex(-1);
        }
      }}
    >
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
          aria-expanded={showSuggestionsListbox}
          aria-controls={showSuggestionsListbox ? listboxId : undefined}
          aria-activedescendant={activeOptionId}
          aria-label="Buscar útiles, papel o carpetas"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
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
        <div className="autocomplete-dropdown">
          {showRecentDropdown ? (
            <div className="autocomplete-section" aria-label="Búsquedas recientes">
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
                {recentSearches.map((term) => (
                  <li key={`recent-${term}`} className="autocomplete-row">
                    <button
                      type="button"
                      className="autocomplete-item-btn"
                      onClick={() => {
                        onChange(term);
                        recordSearch(term);
                        setIsOpen(false);
                        setActiveIndex(-1);
                        onSubmit();
                      }}
                    >
                      <span className="autocomplete-item-icon">
                        <StoreIcon name="clock" size={15} />
                      </span>
                      <span className="autocomplete-item-title">{term}</span>
                    </button>
                    <button
                      type="button"
                      className="autocomplete-remove-btn"
                      aria-label={`Quitar búsqueda reciente ${term}`}
                      onClick={() => removeRecent(term)}
                    >
                      <StoreIcon name="close" size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="autocomplete-section">
              {matchingCategories.length === 0 && matchingProducts.length === 0 && (
                <div className="autocomplete-empty">
                  Sin coincidencias exactas para “{trimmed}”.
                </div>
              )}

              <ul
                id={listboxId}
                role="listbox"
                aria-label="Sugerencias de búsqueda"
                className="autocomplete-list"
              >
                {options.map((option, idx) => {
                  const isActive = idx === activeIndex;

                  if (option.kind === 'category') {
                    return (
                      <li
                        key={option.key}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        className={`autocomplete-row autocomplete-item-btn${isActive ? ' is-active' : ''}`}
                        onMouseDown={(event) => event.preventDefault()}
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
                        className={`autocomplete-row autocomplete-item-btn${isActive ? ' is-active' : ''}`}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => chooseOption(option)}
                      >
                        <span className="autocomplete-thumb" aria-hidden="true">
                          <ProductImage
                            src={option.product.image}
                            alt=""
                            fallbackLabel=""
                            showSkeleton={false}
                            className="autocomplete-thumb-img"
                            width={38}
                            height={44}
                          />
                        </span>
                        <span className="autocomplete-item-body">
                          <span className="autocomplete-item-title">
                            <HighlightedMatch text={option.product.name} query={trimmed} />
                          </span>
                          <small className="autocomplete-item-meta">
                            {catLabel} · {formatPrice(option.product.price)}
                            {!option.product.inStock ? ' · Agotado' : ''}
                          </small>
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li
                      key={option.key}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      className={`autocomplete-row autocomplete-row-footer autocomplete-item-btn${isActive ? ' is-active' : ''}`}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => chooseOption(option)}
                    >
                      <span className="autocomplete-item-icon">
                        <StoreIcon name="search" size={15} />
                      </span>
                      <span className="autocomplete-item-title">
                        Ver todos los resultados para “<strong>{option.query}</strong>”
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
