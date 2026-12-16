import { useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CATEGORIES } from '../data/categories';
import { DEFAULT_COLOR_PALETTE } from '../data/variants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CategoryId, ColorVariant, OptionVariant, Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ProductImage } from './ProductImage';

interface AdminCmsModalProps {
  isOpen: boolean;
  products: Product[];
  catalogSource: 'supabase' | 'local';
  catalogError?: string;
  onClose: () => void;
  onSaveProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onResetCatalog: () => void;
}

function createEmptyProduct(category: CategoryId): Product {
  return {
    id: `prod-${Date.now()}`,
    name: '',
    category,
    brand: 'Varias marcas',
    price: 5.0,
    unit: 'Unidad',
    shortDescription: '',
    description: '',
    image: '',
    imageAlt: '',
    inStock: true,
    featured: false,
    badge: '',
    specs: [{ label: 'Presentación', value: 'Unidad' }],
    tags: [],
    colorVariants: [],
    optionVariants: [],
    optionLabel: '',
  };
}

export function AdminCmsModal({
  isOpen,
  products,
  catalogSource,
  catalogError,
  onClose,
  onSaveProduct,
  onDeleteProduct,
  onResetCatalog,
}: AdminCmsModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('cuadernos');
  const [draft, setDraft] = useState<Product>(() => createEmptyProduct('cuadernos'));
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#1E5B44');
  const [optionInput, setOptionInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [session, setSession] = useState<Session | null>();
  const [authFeedback, setAuthFeedback] = useState('');
  const [authPending, setAuthPending] = useState(false);
  const canEdit = !isSupabaseConfigured
    || (session?.user.is_anonymous === false && session.user.app_metadata.copias_gela_admin === true);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  const productsInCategory = useMemo(
    () => products.filter((item) => item.category === selectedCategory),
    [products, selectedCategory],
  );

  if (!isOpen) return null;

  const handleSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const form = new FormData(event.currentTarget);
    setAuthPending(true);
    setAuthFeedback('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      });
      if (error) setAuthFeedback('No se pudo iniciar sesión. Verifica tus datos e inténtalo de nuevo.');
    } finally {
      setAuthPending(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    setAuthPending(true);
    setAuthFeedback('');
    try {
      const { error } = await supabase.auth.signOut({ scope: 'local' });
      if (error) setAuthFeedback('No se pudo cerrar la sesión.');
    } finally {
      setAuthPending(false);
    }
  };

  const handleDelete = async (productId: string) => {
    if (saving) return;
    setSaving(true);
    setFeedback('');
    try {
      await onDeleteProduct(productId);
      if (draft.id === productId) {
        setDraft(createEmptyProduct(selectedCategory));
        setIsEditingExisting(false);
      }
      setFeedback('Producto eliminado del catálogo.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo eliminar el producto.');
    } finally {
      setSaving(false);
    }
  };

  const handleSelectCategory = (category: CategoryId) => {
    setSelectedCategory(category);
    setDraft(createEmptyProduct(category));
    setIsEditingExisting(false);
    setFeedback('');
  };

  const handleEditProduct = (product: Product) => {
    setDraft({
      ...product,
      colorVariants: product.colorVariants ? [...product.colorVariants] : [],
      optionVariants: product.optionVariants ? [...product.optionVariants] : [],
      specs: product.specs ? [...product.specs] : [],
    });
    setIsEditingExisting(true);
    setFeedback('');
  };

  const handleTogglePaletteColor = (color: ColorVariant) => {
    const current = draft.colorVariants ?? [];
    const exists = current.some((c) => c.id === color.id);
    const next = exists ? current.filter((c) => c.id !== color.id) : [...current, color];
    setDraft((prev) => ({ ...prev, colorVariants: next }));
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    if (!trimmed) return;
    const id = trimmed
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const current = draft.colorVariants ?? [];
    if (current.some((c) => c.id === id)) return;

    setDraft((prev) => ({
      ...prev,
      colorVariants: [...current, { id, name: trimmed, hex: customColorHex }],
    }));
    setCustomColorName('');
  };

  const handleAddOptionVariant = () => {
    const trimmed = optionInput.trim();
    if (!trimmed) return;
    const id = trimmed
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const current: OptionVariant[] = draft.optionVariants ?? [];
    if (current.some((o) => o.id === id)) return;

    setDraft((prev) => ({
      ...prev,
      optionLabel: prev.optionLabel || 'Marca / Presentación',
      optionVariants: [...current, { id, label: trimmed }],
    }));
    setOptionInput('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!draft.name.trim()) {
      setFeedback('Ingresa el nombre del producto antes de guardar.');
      return;
    }

    setSaving(true);
    setFeedback('');
    try {
      const normalizedProduct: Product = {
        ...draft,
        name: draft.name.trim(),
        brand: draft.brand.trim() || 'Varias marcas',
        unit: draft.unit.trim() || 'Unidad',
        shortDescription: draft.shortDescription.trim() || draft.name.trim(),
        description: draft.description.trim() || draft.shortDescription.trim() || draft.name.trim(),
        imageAlt: draft.imageAlt.trim() || draft.name.trim(),
        badge: draft.badge?.trim() || undefined,
        tags: [
          draft.name.toLowerCase(),
          draft.brand.toLowerCase(),
          draft.category,
          ...(draft.optionVariants?.map((o) => o.label.toLowerCase()) ?? []),
        ],
      };

      await onSaveProduct(normalizedProduct);
      setFeedback(
        isEditingExisting
          ? 'Producto actualizado correctamente.'
          : 'Nuevo producto agregado al catálogo.',
      );
      setDraft(createEmptyProduct(selectedCategory));
      setIsEditingExisting(false);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'No se pudo guardar el producto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog cms-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cms-modal-title"
      >
        <div className="cms-header">
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <h2 id="cms-modal-title" className="drawer-title">
                Panel Admin CMS — Copias Gela
              </h2>
              <span className={`badge ${catalogSource === 'supabase' ? 'badge-accent' : 'badge-warm'}`}>
                {catalogSource === 'supabase'
                  ? 'Conectado a Supabase'
                  : isSupabaseConfigured
                    ? 'Supabase con respaldo local'
                    : 'Modo local (listo para Supabase)'}
              </span>
            </div>
            <p className="drawer-subtitle">
              Organiza productos por categoría, sube URLs de imágenes y agrega variantes de colores
              o marcas (Report, Milenium y más).
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="modal-close"
            style={{ position: 'static', float: 'none' }}
            onClick={onClose}
            aria-label="Cerrar panel de administración"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {catalogError && <p role="status">{catalogError}</p>}
        {isSupabaseConfigured && (
          <div className="cms-form">
            {session === undefined && <p role="status">Comprobando sesión…</p>}
            {session === null && (
              <form className="cms-form-grid" onSubmit={handleSignIn}>
                <div className="form-field">
                  <label className="filter-label" htmlFor="cms-email">Correo de administrador</label>
                  <input className="text-input" id="cms-email" name="email" type="email" autoComplete="username" required />
                </div>
                <div className="form-field">
                  <label className="filter-label" htmlFor="cms-password">Contraseña</label>
                  <input className="text-input" id="cms-password" name="password" type="password" autoComplete="current-password" required />
                </div>
                <button type="submit" className="btn btn-primary" disabled={authPending}>
                  {authPending ? 'Iniciando sesión…' : 'Iniciar sesión'}
                </button>
              </form>
            )}
            {session && (
              <div className="cms-panel-bar">
                <p>{canEdit ? session.user.email : 'Esta cuenta no tiene acceso al CMS de Copias Gela.'}</p>
                <button type="button" className="btn btn-secondary" disabled={authPending || saving} onClick={() => void handleSignOut()}>
                  Cerrar sesión
                </button>
              </div>
            )}
            {authFeedback && <p role="alert">{authFeedback}</p>}
          </div>
        )}

        {canEdit && <>
        <div className="category-strip" role="tablist" aria-label="Categorías del CMS">
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.id}
                className="category-pill"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => handleSelectCategory(cat.id)}
              >
                <span>{cat.shortLabel}</span>
                <span className="pill-count">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="cms-layout">
          <div className="cms-list-panel">
            <div className="cms-panel-bar">
              <h3>Productos en esta categoría ({productsInCategory.length})</h3>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ minHeight: '36px', padding: '6px 14px', fontSize: '0.82rem' }}
                onClick={() => {
                  setDraft(createEmptyProduct(selectedCategory));
                  setIsEditingExisting(false);
                }}
              >
                + Nuevo
              </button>
            </div>

            <ul className="cms-product-list">
              {productsInCategory.map((item) => (
                <li key={item.id} className="cms-product-row">
                  <div>
                    <div className="cms-product-name">{item.name}</div>
                    <div className="cms-product-meta">
                      {formatPrice(item.price)} · {item.brand} ·{' '}
                      {item.colorVariants?.length ?? 0} colores
                    </div>
                  </div>
                  <div className="cms-row-actions">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ minHeight: '34px', padding: '4px 10px', fontSize: '0.82rem' }}
                      onClick={() => handleEditProduct(item)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn-link-danger"
                      disabled={saving}
                      onClick={() => void handleDelete(item.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {!isSupabaseConfigured && (
              <button
                type="button"
                className="btn btn-ghost"
                style={{ marginTop: '12px', fontSize: '0.82rem' }}
                onClick={() => {
                  onResetCatalog();
                  setFeedback('Catálogo restablecido a los productos base.');
                }}
              >
                Restablecer catálogo base
              </button>
            )}
          </div>

          <form className="cms-form" onSubmit={handleSubmit}>
            <h3>{isEditingExisting ? 'Editar producto' : 'Agregar nuevo producto'}</h3>

            <div className="cms-form-grid">
              <div className="form-field">
                <label htmlFor="cms-name" className="filter-label">
                  Nombre del producto *
                </label>
                <input
                  id="cms-name"
                  type="text"
                  className="text-input"
                  value={draft.name}
                  onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej. Papel Bond A4 75 g"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="cms-category" className="filter-label">
                  Categoría
                </label>
                <select
                  id="cms-category"
                  className="filter-select"
                  value={draft.category}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, category: e.target.value as CategoryId }))
                  }
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="cms-brand" className="filter-label">
                  Marca
                </label>
                <input
                  id="cms-brand"
                  type="text"
                  className="text-input"
                  value={draft.brand}
                  onChange={(e) => setDraft((prev) => ({ ...prev, brand: e.target.value }))}
                  placeholder="Ej. Report, Milenium, APU"
                />
              </div>

              <div className="form-field">
                <label htmlFor="cms-price" className="filter-label">
                  Precio (S/)
                </label>
                <input
                  id="cms-price"
                  type="number"
                  min="0"
                  step="0.1"
                  className="text-input"
                  value={draft.price}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, price: Number(e.target.value) || 0 }))
                  }
                />
              </div>

              <div className="form-field">
                <label htmlFor="cms-unit" className="filter-label">
                  Presentación / Unidad
                </label>
                <input
                  id="cms-unit"
                  type="text"
                  className="text-input"
                  value={draft.unit}
                  onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
                  placeholder="Unidad, Paquete x 500 hojas, Caja"
                />
              </div>

              <div className="form-field">
                <label htmlFor="cms-image" className="filter-label">
                  URL de imagen del producto
                </label>
                <input
                  id="cms-image"
                  type="url"
                  className="text-input"
                  value={draft.image}
                  onChange={(e) => setDraft((prev) => ({ ...prev, image: e.target.value }))}
                  placeholder="https://..."
                />
              </div>
            </div>

            {draft.image && (
              <div className="cms-image-preview">
                <ProductImage
                  src={draft.image}
                  alt={draft.name || 'Vista previa del producto'}
                  fallbackLabel={draft.name || 'Vista previa'}
                />
              </div>
            )}

            <div className="form-field">
              <label htmlFor="cms-short-desc" className="filter-label">
                Descripción corta
              </label>
              <input
                id="cms-short-desc"
                type="text"
                className="text-input"
                value={draft.shortDescription}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
                placeholder="Resumen breve para la tarjeta del catálogo"
              />
            </div>

            <div className="form-field">
              <span className="filter-label">Variantes de color (primarios, secundarios y más)</span>
              <div className="cms-color-chips">
                {DEFAULT_COLOR_PALETTE.map((color) => {
                  const active = (draft.colorVariants ?? []).some((c) => c.id === color.id);
                  return (
                    <button
                      key={color.id}
                      type="button"
                      className={`color-chip-btn ${active ? 'is-active' : ''}`}
                      onClick={() => handleTogglePaletteColor(color)}
                    >
                      <span
                        className="inline-swatch"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="cms-inline-adder">
                <input
                  type="color"
                  value={customColorHex}
                  onChange={(e) => setCustomColorHex(e.target.value)}
                  aria-label="Seleccionar color personalizado"
                  className="color-picker-input"
                />
                <input
                  type="text"
                  className="text-input"
                  value={customColorName}
                  onChange={(e) => setCustomColorName(e.target.value)}
                  placeholder="Nuevo color (ej. Turquesa, Dorado)"
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddCustomColor}
                >
                  Añadir color
                </button>
              </div>
            </div>

            <div className="form-field">
              <span className="filter-label">
                Opciones de marca o formato (ej. Report, Milenium, A4, A5)
              </span>
              <div className="cms-inline-adder">
                <input
                  type="text"
                  className="text-input"
                  value={optionInput}
                  onChange={(e) => setOptionInput(e.target.value)}
                  placeholder="Agregar marca o formato..."
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleAddOptionVariant}
                >
                  Añadir opción
                </button>
              </div>
              {(draft.optionVariants?.length ?? 0) > 0 && (
                <div className="cms-color-chips">
                  {draft.optionVariants?.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className="color-chip-btn is-active"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          optionVariants: (prev.optionVariants ?? []).filter(
                            (item) => item.id !== opt.id,
                          ),
                        }))
                      }
                      title="Clic para quitar"
                    >
                      <span>{opt.label} ×</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="filter-checkbox" style={{ alignSelf: 'flex-start' }}>
              <input
                type="checkbox"
                checked={draft.inStock}
                onChange={(e) => setDraft((prev) => ({ ...prev, inStock: e.target.checked }))}
              />
              <span>Disponible en stock</span>
            </label>

            {feedback && (
              <p className="ticket-status" role="status">
                {feedback}
              </p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? 'Guardando...'
                  : isEditingExisting
                    ? 'Guardar cambios'
                    : 'Agregar al catálogo'}
              </button>
              {isEditingExisting && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setDraft(createEmptyProduct(selectedCategory));
                    setIsEditingExisting(false);
                  }}
                >
                  Cancelar edición
                </button>
              )}
            </div>
          </form>
        </div>
        </>}
      </div>
    </div>
  );
}
