import { useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CATEGORIES } from '../data/categories';
import { DEFAULT_COLOR_PALETTE } from '../data/variants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CatalogSnapshot } from '../services/catalogService';
import '../styles/cms.css';
import type { CategoryId, ColorVariant, OptionVariant, Product } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { ImageUploader } from './admin/ImageUploader';
import { ProductImage } from './ProductImage';
import { StoreIcon, type StoreIconName } from './StoreIcon';

interface AdminCmsModalProps {
  products: Product[];
  catalogSource: CatalogSnapshot['source'];
  isCatalogLoading: boolean;
  onRetry: () => void;
  onClose: () => void;
  onSaveProduct: (product: Product, editingExisting: boolean) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
}

type AdminSection = 'products' | 'categories' | 'images' | 'status';

const ADMIN_SECTIONS: { id: AdminSection; label: string; title: string; icon: StoreIconName }[] = [
  { id: 'products', label: 'Productos', title: 'Productos', icon: 'package' },
  { id: 'categories', label: 'Categorías', title: 'Categorías', icon: 'layoutGrid' },
  { id: 'images', label: 'Imágenes', title: 'Imágenes', icon: 'image' },
  { id: 'status', label: 'Estado y sesión', title: 'Estado y sesión', icon: 'database' },
];

function createEmptyProduct(category: CategoryId): Product {
  return {
    id: `prod-${crypto.randomUUID()}`,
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
  products,
  catalogSource,
  isCatalogLoading,
  onRetry,
  onClose,
  onSaveProduct,
  onDeleteProduct,
}: AdminCmsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('cuadernos');
  const [draft, setDraft] = useState<Product>(() => createEmptyProduct('cuadernos'));
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#1E5B44');
  const [optionInput, setOptionInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState<AdminSection>('products');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [session, setSession] = useState<Session | null>();
  const [authFeedback, setAuthFeedback] = useState('');
  const [authPending, setAuthPending] = useState(false);
  const isAdmin = session?.user.is_anonymous === false
    && session.user.app_metadata.copias_gela_admin === true;
  const canEdit = isAdmin && catalogSource === 'supabase' && !isCatalogLoading;

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    closeButtonRef.current?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = originalOverflow;
      if (previousFocused?.isConnected) previousFocused.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (canEdit) closeButtonRef.current?.focus();
  }, [canEdit]);

  useEffect(() => {
    if (!isSidebarOpen) return;
    sidebarRef.current?.querySelector<HTMLButtonElement>('.cms-nav-item')?.focus();
  }, [isSidebarOpen]);

  const closeMobileSidebar = () => {
    setIsSidebarOpen(false);
    window.requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  };

  const productsInCategory = useMemo(
    () => products.filter((item) => item.category === selectedCategory),
    [products, selectedCategory],
  );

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
      if (error) throw error;
    } catch {
      setAuthFeedback('No se pudo iniciar sesión. Verifica tus datos e inténtalo de nuevo.');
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
      if (error) throw error;
    } catch {
      setAuthFeedback('No se pudo cerrar la sesión.');
    } finally {
      setAuthPending(false);
    }
  };

  const handleDelete = async ({ id: productId, name }: Product) => {
    if (!canEdit || saving || !window.confirm(`¿Eliminar «${name}» del catálogo?`)) return;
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
    nameInputRef.current?.focus();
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
    if (!canEdit || saving) return;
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

      await onSaveProduct(normalizedProduct, isEditingExisting);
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


  const selectSection = (next: AdminSection) => {
    setSection(next);
    setIsSidebarOpen(false);
  };

  const handleNewProduct = () => {
    setDraft(createEmptyProduct(selectedCategory));
    setIsEditingExisting(false);
    setFeedback('');
    nameInputRef.current?.focus();
  };

  const activeSection = ADMIN_SECTIONS.find((item) => item.id === section) ?? ADMIN_SECTIONS[0];

  const productsSection = (
    <div className="cms-stack">
      <div className="cms-card cms-toolbar">
        <div className="form-field">
          <label htmlFor="cms-category-filter" className="field-label">
            Categoría
          </label>
          <select
            id="cms-category-filter"
            className="field-select"
            value={selectedCategory}
            onChange={(event) => handleSelectCategory(event.target.value as CategoryId)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label} ({products.filter((p) => p.category === cat.id).length})
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="button button-primary" onClick={handleNewProduct}>
          <StoreIcon name="plus" size={18} />
          <span>Nuevo producto</span>
        </button>
      </div>

      <div className="cms-layout">
        <div className="cms-list-panel cms-card">
          <h3>Productos en esta categoría ({productsInCategory.length})</h3>
          {productsInCategory.length === 0 && (
            <p className="cms-empty">Aún no hay productos en esta categoría.</p>
          )}
          <ul className="cms-product-list">
            {productsInCategory.map((item) => (
              <li key={item.id} className="cms-product-row">
                <div>
                  <div className="cms-product-name">{item.name}</div>
                  <div className="cms-product-meta">
                    {formatPrice(item.price)} · {item.brand} · {item.colorVariants?.length ?? 0} colores
                  </div>
                </div>
                <div className="cms-row-actions">
                  <button type="button" className="text-link" onClick={() => handleEditProduct(item)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="text-link cms-danger"
                    disabled={saving}
                    onClick={() => void handleDelete(item)}
                  >
                    Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

              <form className="cms-form cms-card" onSubmit={handleSubmit}>
                <h3>{isEditingExisting ? 'Editar producto' : 'Agregar nuevo producto'}</h3>
    
                <div className="cms-form-grid">
                  <div className="form-field">
                    <label htmlFor="cms-name" className="field-label">
                      Nombre del producto *
                    </label>
                    <input
                      ref={nameInputRef}
                      id="cms-name"
                      type="text"
                      className="field-input"
                      value={draft.name}
                      onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Ej. Papel Bond A4 75 g"
                      required
                    />
                  </div>
    
                  <div className="form-field">
                    <label htmlFor="cms-category" className="field-label">
                      Categoría
                    </label>
                    <select
                      id="cms-category"
                      className="field-select"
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
                    <label htmlFor="cms-brand" className="field-label">
                      Marca
                    </label>
                    <input
                      id="cms-brand"
                      type="text"
                      className="field-input"
                      value={draft.brand}
                      onChange={(e) => setDraft((prev) => ({ ...prev, brand: e.target.value }))}
                      placeholder="Ej. Report, Milenium, APU"
                    />
                  </div>
    
                  <div className="form-field">
                    <label htmlFor="cms-price" className="field-label">
                      Precio (S/)
                    </label>
                    <input
                      id="cms-price"
                      type="number"
                      min="0"
                      step="0.01"
                      className="field-input"
                      value={draft.price}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, price: Number(e.target.value) || 0 }))
                      }
                    />
                  </div>
    
                  <div className="form-field">
                    <label htmlFor="cms-unit" className="field-label">
                      Presentación / Unidad
                    </label>
                    <input
                      id="cms-unit"
                      type="text"
                      className="field-input"
                      value={draft.unit}
                      onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
                      placeholder="Unidad, Paquete x 500 hojas, Caja"
                    />
                  </div>
    
                  <div className="form-field cms-field-wide">
                    <label htmlFor="cms-image" className="field-label">
                      Imagen del producto
                    </label>
                    <input
                      id="cms-image"
                      type="url"
                      className="field-input"
                      value={draft.image}
                      onChange={(e) => setDraft((prev) => ({ ...prev, image: e.target.value }))}
                      placeholder="https://… o sube una foto"
                    />
                    <ImageUploader
                      key={draft.id}
                      inputId="cms-image-file"
                      disabled={saving}
                      onUploaded={(url) => setDraft((prev) => ({ ...prev, image: url }))}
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
                  <label htmlFor="cms-short-desc" className="field-label">
                    Descripción corta
                  </label>
                  <input
                    id="cms-short-desc"
                    type="text"
                    className="field-input"
                    value={draft.shortDescription}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, shortDescription: e.target.value }))
                    }
                    placeholder="Resumen breve para la tarjeta del catálogo"
                  />
                </div>
    
                <div className="form-field">
                  <label htmlFor="cms-description" className="field-label">Descripción en la ficha</label>
                  <textarea
                    id="cms-description"
                    className="field-input field-textarea"
                    rows={3}
                    value={draft.description}
                    onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
                  />
                </div>
    
                <div className="form-field">
                  <span className="field-label">Variantes de color (primarios, secundarios y más)</span>
                  <div className="cms-color-chips">
                    {DEFAULT_COLOR_PALETTE.map((color) => {
                      const active = (draft.colorVariants ?? []).some((c) => c.id === color.id);
                      return (
                        <button
                          key={color.id}
                          type="button"
                          className={`color-chip-btn ${active ? 'is-active' : ''}`}
                          aria-pressed={active}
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
                      className="field-input"
                      value={customColorName}
                      onChange={(e) => setCustomColorName(e.target.value)}
                      aria-label="Nombre del color personalizado"
                      placeholder="Ej. Turquesa"
                    />
                    <button
                      type="button"
                      className="button button-ghost"
                      onClick={handleAddCustomColor}
                    >
                      Añadir color
                    </button>
                  </div>
                </div>
    
                <div className="form-field">
                  <span className="field-label">
                    Opciones de marca o formato (ej. Report, Milenium, A4, A5)
                  </span>
                  <div className="cms-inline-adder">
                    <input
                      type="text"
                      className="field-input"
                      value={optionInput}
                      onChange={(e) => setOptionInput(e.target.value)}
                      aria-label="Nombre de la opción de marca o formato"
                      placeholder="Ej. Formato A4"
                    />
                    <button
                      type="button"
                      className="button button-ghost"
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
    
                <label className="cms-checkbox">
                  <input
                    type="checkbox"
                    checked={draft.inStock}
                    onChange={(e) => setDraft((prev) => ({ ...prev, inStock: e.target.checked }))}
                  />
                  <span>Disponible en stock</span>
                </label>
    
                <label className="cms-checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.featured)}
                    onChange={(event) => setDraft((current) => ({ ...current, featured: event.target.checked }))}
                  />
                  <span>Mostrar en la selección del mostrador</span>
                </label>
    
                {feedback && (
                  <p className="ticket-status" role="status">
                    {feedback}
                  </p>
                )}
    
                <div className="cms-form-actions">
                  <button type="submit" className="button button-primary" disabled={saving}>
                    {saving
                      ? 'Guardando...'
                      : isEditingExisting
                        ? 'Guardar cambios'
                        : 'Agregar al catálogo'}
                  </button>
                  {isEditingExisting && (
                    <button
                      type="button"
                      className="button button-ghost"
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
    </div>
  );

  const categoriesSection = (
    <ul className="cms-category-grid">
      {CATEGORIES.map((cat) => {
        const count = products.filter((p) => p.category === cat.id).length;
        return (
          <li key={cat.id} className="cms-card cms-category-card">
            <div className="cms-category-card-head">
              <h3>{cat.label}</h3>
              <span className="pill-count">{count}</span>
            </div>
            <p>{cat.description}</p>
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                handleSelectCategory(cat.id);
                selectSection('products');
              }}
            >
              Ver productos
            </button>
          </li>
        );
      })}
    </ul>
  );

  const imagesSection = (
    <div className="cms-card cms-stack">
      <h3>Subir y optimizar imágenes</h3>
      <p className="cms-section-lead">
        Elige una foto: se redimensiona, se convierte a WebP y se sube a Supabase Storage. Copia la
        URL pública para usarla en cualquier producto.
      </p>
      <ImageUploader inputId="cms-images-file" variant="standalone" />
    </div>
  );

  const statusSection = (
    <div className="cms-status-grid">
      <div className="cms-card">
        <h3>Conexión con Supabase</h3>
        <p role="status" className={catalogSource === 'supabase' ? 'cms-status-ok' : 'cms-status-warn'}>
          {isCatalogLoading
            ? 'Cargando catálogo…'
            : catalogSource === 'supabase'
              ? 'Conectado: los cambios se guardan en el catálogo en línea.'
              : 'Sin conexión al catálogo en línea.'}
        </p>
        <p className="cms-product-meta">{products.length} productos en el catálogo.</p>
        <button type="button" className="button button-ghost" disabled={isCatalogLoading} onClick={onRetry}>
          <StoreIcon name="refresh" size={18} />
          <span>{isCatalogLoading ? 'Actualizando…' : 'Recargar catálogo'}</span>
        </button>
      </div>
      <div className="cms-card">
        <h3>Sesión</h3>
        <p>{session?.user.email}</p>
        <button
          type="button"
          className="button button-ghost"
          disabled={authPending || saving}
          onClick={() => void handleSignOut()}
        >
          <StoreIcon name="logOut" size={18} />
          <span>Cerrar sesión</span>
        </button>
        {authFeedback && <p role="alert">{authFeedback}</p>}
      </div>
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      className={`cms-dialog${canEdit ? ' cms-dialog--app' : ''}`}
      aria-labelledby="cms-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (isSidebarOpen) {
          closeMobileSidebar();
          return;
        }
        onClose();
      }}
    >
      {canEdit ? (
        <div className="cms-app">
          <aside
            ref={sidebarRef}
            id="cms-sidebar"
            className={`cms-sidebar${isSidebarOpen ? ' is-open' : ''}`}
            aria-label="Secciones del panel"
          >
            <div className="cms-sidebar-brand">
              <strong>Copias Gela</strong>
              <span>Administración</span>
            </div>
            <nav>
              <ul className="cms-nav">
                {ADMIN_SECTIONS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="cms-nav-item"
                      aria-current={section === item.id ? 'page' : undefined}
                      onClick={() => selectSection(item.id)}
                    >
                      <StoreIcon name={item.icon} size={18} />
                      <span>{item.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
            <p className="cms-sidebar-user">{session?.user.email}</p>
          </aside>
          {isSidebarOpen && (
            <button
              type="button"
              className="cms-scrim"
              aria-label="Cerrar menú"
              onClick={closeMobileSidebar}
            />
          )}

          <div className="cms-main">
            <header className="cms-topbar">
              <button
                ref={menuButtonRef}
                type="button"
                className="dialog-close cms-menu-btn"
                aria-label="Abrir menú de secciones"
                aria-expanded={isSidebarOpen}
                aria-controls="cms-sidebar"
                onClick={() => setIsSidebarOpen((open) => !open)}
              >
                <StoreIcon name="menu" size={18} />
              </button>
              <h2 id="cms-modal-title" className="cms-topbar-title">
                {activeSection.title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                className="dialog-close"
                onClick={onClose}
                aria-label="Cerrar panel de administración"
              >
                <StoreIcon name="close" size={18} />
              </button>
            </header>
            <div className="cms-content">
              {section === 'products' && productsSection}
              {section === 'categories' && categoriesSection}
              {section === 'images' && imagesSection}
              {section === 'status' && statusSection}
            </div>
          </div>
        </div>
      ) : (
        <>
        <div className="cms-header">
          <div>
            <h2 id="cms-modal-title" className="drawer-title">Administración del catálogo</h2>
            <p className="drawer-subtitle">Copias Gela</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="dialog-close"
            onClick={onClose}
            aria-label="Cerrar panel de administración"
          >
            <StoreIcon name="close" size={18} />
          </button>
        </div>

        {!isSupabaseConfigured && <p role="status">El panel se habilita al configurar Supabase.</p>}
        {isSupabaseConfigured && (
          <div className="cms-form">
            {session === undefined && <p role="status">Comprobando sesión…</p>}
            {session === null && (
              <form className="cms-login-form" onSubmit={handleSignIn}>
                <div className="form-field">
                  <label className="field-label" htmlFor="cms-email">Correo de administrador</label>
                  <input className="field-input" id="cms-email" name="email" type="email" autoComplete="username" required />
                </div>
                <div className="form-field">
                  <label className="field-label" htmlFor="cms-password">Contraseña</label>
                  <input className="field-input" id="cms-password" name="password" type="password" autoComplete="current-password" required />
                </div>
                <button type="submit" className="button button-primary" disabled={authPending}>
                  {authPending ? 'Iniciando sesión…' : 'Iniciar sesión'}
                </button>
              </form>
            )}
            {session && (
              <div className="cms-panel-bar">
                <p>{isAdmin ? session.user.email : 'Esta cuenta no tiene acceso al CMS de Copias Gela.'}</p>
                <button type="button" className="button button-ghost" disabled={authPending || saving} onClick={() => void handleSignOut()}>
                  Cerrar sesión
                </button>
              </div>
            )}
            {authFeedback && <p role="alert">{authFeedback}</p>}
          </div>
        )}

        {isAdmin && !canEdit && (
          <div className="cms-panel-bar">
            <p role="status">{isCatalogLoading ? 'Cargando catálogo…' : 'No se pudo conectar al catálogo de Supabase.'}</p>
            {!isCatalogLoading && (
              <button type="button" className="button button-ghost" onClick={onRetry}>Reintentar</button>
            )}
          </div>
        )}
        </>
      )}
    </dialog>
  );
}
