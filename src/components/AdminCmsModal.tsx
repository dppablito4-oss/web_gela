import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { CATEGORIES } from '../data/categories';
import { DEFAULT_COLOR_PALETTE } from '../data/variants';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { CatalogSnapshot } from '../services/catalogService';
import { deleteProductImage } from '../services/imageStorageService';
import '../styles/cms.css';
import type {
  CategoryId,
  ColorVariant,
  OptionVariant,
  Product,
  ProductSpec,
} from '../types/product';
import { createSafeId, isSafeProductImageUrl, toVariantSlug } from '../utils/adminHelpers';
import { normalizeText } from '../utils/filterProducts';
import { formatPrice } from '../utils/formatPrice';
import { lockPageScroll } from '../utils/scrollLock';
import { AdminIcon, type AdminIconName } from './admin/AdminIcon';
import { ImageUploader } from './admin/ImageUploader';
import { ProductImage } from './ProductImage';
import { StoreIcon } from './StoreIcon';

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

type PendingGuardAction =
  | { type: 'close' }
  | { type: 'selectCategory'; category: CategoryId }
  | { type: 'newProduct' }
  | { type: 'editProduct'; product: Product }
  | { type: 'cancelEdit' }
  | { type: 'signOut' }
  | { type: 'openCategoryAndProducts'; category: CategoryId };

const ADMIN_SECTIONS: { id: AdminSection; label: string; title: string; icon: AdminIconName }[] = [
  { id: 'products', label: 'Productos', title: 'Productos', icon: 'package' },
  { id: 'categories', label: 'Categorías', title: 'Categorías', icon: 'layoutGrid' },
  { id: 'images', label: 'Imágenes', title: 'Imágenes', icon: 'image' },
  { id: 'status', label: 'Estado y sesión', title: 'Estado y sesión', icon: 'database' },
];

function createEmptyProduct(category: CategoryId): Product {
  return {
    id: createSafeId('prod'),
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

function computeDraftSignature(draft: Product, priceInput: string): string {
  return JSON.stringify({
    id: draft.id,
    name: draft.name,
    category: draft.category,
    brand: draft.brand,
    priceInput,
    unit: draft.unit,
    shortDescription: draft.shortDescription,
    description: draft.description,
    image: draft.image,
    imageAlt: draft.imageAlt,
    inStock: draft.inStock,
    featured: Boolean(draft.featured),
    badge: draft.badge ?? '',
    specs: draft.specs ?? [],
    tags: draft.tags ?? [],
    colorVariants: draft.colorVariants ?? [],
    optionVariants: draft.optionVariants ?? [],
    optionLabel: draft.optionLabel ?? '',
  });
}

function createInitialDraftState(category: CategoryId) {
  const product = createEmptyProduct(category);
  const priceInput = product.price.toFixed(2);
  return {
    product,
    priceInput,
    signature: computeDraftSignature(product, priceInput),
  };
}

function cloneProductDraft(product: Product): Product {
  return {
    ...product,
    badge: product.badge ?? '',
    optionLabel: product.optionLabel ?? '',
    colorVariants: product.colorVariants ? product.colorVariants.map((c) => ({ ...c })) : [],
    optionVariants: product.optionVariants ? product.optionVariants.map((o) => ({ ...o })) : [],
    specs: product.specs ? product.specs.map((s) => ({ ...s })) : [],
    tags: product.tags ? [...product.tags] : [],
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
  const initialDraft = useMemo(() => createInitialDraftState('cuadernos'), []);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const keepEditingButtonRef = useRef<HTMLButtonElement | null>(null);
  const pendingUploadedUrlsRef = useRef<Set<string>>(new Set());
  const editingOriginalImageRef = useRef<string>('');

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('cuadernos');
  const [productSearch, setProductSearch] = useState('');
  const [draft, setDraft] = useState<Product>(initialDraft.product);
  const [priceInput, setPriceInput] = useState<string>(initialDraft.priceInput);
  const [baselineSignature, setBaselineSignature] = useState<string>(initialDraft.signature);
  const [isEditingExisting, setIsEditingExisting] = useState(false);

  const [customColorName, setCustomColorName] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#1E5B44');
  const [optionInput, setOptionInput] = useState('');
  const [optionDeltaInput, setOptionDeltaInput] = useState('');
  const [specLabelInput, setSpecLabelInput] = useState('');
  const [specValueInput, setSpecValueInput] = useState('');
  const [tagInput, setTagInput] = useState('');

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingGuardAction | null>(null);
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState<AdminSection>('products');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [feedbackKind, setFeedbackKind] = useState<'status' | 'error'>('status');
  const [session, setSession] = useState<Session | null>();
  const [authFeedback, setAuthFeedback] = useState('');
  const [authPending, setAuthPending] = useState(false);

  const isAdmin =
    Boolean(session?.user) &&
    session?.user.is_anonymous !== true &&
    session?.user.app_metadata?.copias_gela_admin === true;
  const showAppShell = isAdmin && (catalogSource === 'supabase' || isCatalogLoading);
  const canEdit = isAdmin && catalogSource === 'supabase' && !isCatalogLoading;

  const isDirty = useMemo(
    () => computeDraftSignature(draft, priceInput) !== baselineSignature,
    [draft, priceInput, baselineSignature],
  );

  const defaultColorIds = useMemo(
    () => new Set(DEFAULT_COLOR_PALETTE.map((c) => c.id)),
    [],
  );

  const customColors = useMemo(
    () => (draft.colorVariants ?? []).filter((c) => !defaultColorIds.has(c.id)),
    [draft.colorVariants, defaultColorIds],
  );

  const setStatusFeedback = useCallback((message: string, kind: 'status' | 'error' = 'status') => {
    setFeedback(message);
    setFeedbackKind(kind);
  }, []);

  const cleanupPendingUploads = useCallback((keepUrl?: string) => {
    const urls = Array.from(pendingUploadedUrlsRef.current);
    pendingUploadedUrlsRef.current.clear();
    for (const url of urls) {
      if (!keepUrl || url !== keepUrl) {
        void deleteProductImage(url);
      }
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const releaseScrollLock = lockPageScroll(dialog);
    dialog.showModal();
    closeButtonRef.current?.focus();

    return () => {
      cleanupPendingUploads();
      dialog.close();
      releaseScrollLock();
      if (previousFocused?.isConnected) previousFocused.focus({ preventScroll: true });
    };
  }, [cleanupPendingUploads]);

  useEffect(() => {
    if (showAppShell) closeButtonRef.current?.focus();
  }, [showAppShell]);

  useEffect(() => {
    if (!isSidebarOpen) return;
    sidebarRef.current?.querySelector<HTMLButtonElement>('.cms-nav-item')?.focus();
  }, [isSidebarOpen]);

  useEffect(() => {
    if (!pendingAction) return;
    keepEditingButtonRef.current?.focus();
  }, [pendingAction]);

  const closeMobileSidebar = () => {
    setIsSidebarOpen(false);
    window.requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  };

  const productsInCategory = useMemo(() => {
    const categoryItems = products.filter((item) => item.category === selectedCategory);
    const normalizedQuery = normalizeText(productSearch);
    if (!normalizedQuery) return categoryItems;
    return categoryItems.filter((item) =>
      normalizeText(`${item.name} ${item.brand} ${item.unit}`).includes(normalizedQuery),
    );
  }, [products, selectedCategory, productSearch]);

  const resetAdderInputs = () => {
    setCustomColorName('');
    setOptionInput('');
    setOptionDeltaInput('');
    setSpecLabelInput('');
    setSpecValueInput('');
    setTagInput('');
  };

  const loadEmptyDraft = useCallback(
    (category: CategoryId, preservePendingUploads = false) => {
      if (!preservePendingUploads) cleanupPendingUploads();
      editingOriginalImageRef.current = '';
      const next = createInitialDraftState(category);
      setDraft(next.product);
      setPriceInput(next.priceInput);
      setBaselineSignature(next.signature);
      setIsEditingExisting(false);
      setPendingDeleteId(null);
      resetAdderInputs();
    },
    [cleanupPendingUploads],
  );

  const loadProductIntoDraft = useCallback(
    (product: Product) => {
      cleanupPendingUploads();
      const cloned = cloneProductDraft(product);
      const nextPrice = product.price.toFixed(2);
      editingOriginalImageRef.current = product.image;
      setDraft(cloned);
      setPriceInput(nextPrice);
      setBaselineSignature(computeDraftSignature(cloned, nextPrice));
      setIsEditingExisting(true);
      setPendingDeleteId(null);
      setStatusFeedback('');
      resetAdderInputs();
      nameInputRef.current?.focus();
    },
    [cleanupPendingUploads, setStatusFeedback],
  );

  const performSignOut = useCallback(async () => {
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
  }, []);

  const executeGuardAction = useCallback(
    (action: PendingGuardAction) => {
      setPendingAction(null);
      switch (action.type) {
        case 'close':
          cleanupPendingUploads();
          onClose();
          return;
        case 'selectCategory':
          setSelectedCategory(action.category);
          setProductSearch('');
          loadEmptyDraft(action.category);
          setStatusFeedback('');
          return;
        case 'newProduct':
          loadEmptyDraft(selectedCategory);
          setStatusFeedback('');
          nameInputRef.current?.focus();
          return;
        case 'editProduct':
          loadProductIntoDraft(action.product);
          return;
        case 'cancelEdit':
          loadEmptyDraft(selectedCategory);
          setStatusFeedback('');
          return;
        case 'openCategoryAndProducts':
          setSelectedCategory(action.category);
          setProductSearch('');
          loadEmptyDraft(action.category);
          setStatusFeedback('');
          setSection('products');
          setIsSidebarOpen(false);
          return;
        case 'signOut':
          cleanupPendingUploads();
          void performSignOut();
          return;
      }
    },
    [
      cleanupPendingUploads,
      loadEmptyDraft,
      loadProductIntoDraft,
      onClose,
      performSignOut,
      selectedCategory,
      setStatusFeedback,
    ],
  );

  const runGuardedAction = (action: PendingGuardAction) => {
    if (!isDirty) {
      executeGuardAction(action);
      return;
    }
    setPendingAction(action);
  };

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

  const handleConfirmDelete = async (item: Product) => {
    if (!canEdit || saving) return;
    setSaving(true);
    setStatusFeedback('');
    try {
      await onDeleteProduct(item.id);
      if (item.image) {
        void deleteProductImage(item.image);
      }
      if (draft.id === item.id) {
        loadEmptyDraft(selectedCategory);
      }
      setPendingDeleteId(null);
      setStatusFeedback('Producto eliminado del catálogo.');
    } catch (error) {
      setStatusFeedback(
        error instanceof Error ? error.message : 'No se pudo eliminar el producto.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePaletteColor = (color: ColorVariant) => {
    const current = draft.colorVariants ?? [];
    const exists = current.some((c) => c.id === color.id);
    const next = exists ? current.filter((c) => c.id !== color.id) : [...current, color];
    setDraft((prev) => ({ ...prev, colorVariants: next }));
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorName.trim();
    const id = toVariantSlug(trimmed);
    if (!trimmed || !id) return;
    const current = draft.colorVariants ?? [];
    if (current.some((c) => c.id === id)) {
      setStatusFeedback('Ese color ya está incluido en el producto.', 'error');
      return;
    }

    setDraft((prev) => ({
      ...prev,
      colorVariants: [...current, { id, name: trimmed, hex: customColorHex }],
    }));
    setCustomColorName('');
    if (feedbackKind === 'error') setStatusFeedback('');
  };

  const handleAddOptionVariant = () => {
    const trimmed = optionInput.trim();
    const id = toVariantSlug(trimmed);
    if (!trimmed || !id) return;

    const deltaRaw = optionDeltaInput.trim().replace(',', '.');
    let parsedDelta = 0;
    if (deltaRaw) {
      parsedDelta = Number(deltaRaw);
      if (!Number.isFinite(parsedDelta)) {
        setStatusFeedback('El ajuste de precio de la opción debe ser un número válido.', 'error');
        return;
      }
      parsedDelta = Math.round(parsedDelta * 100) / 100;
    }

    const current: OptionVariant[] = draft.optionVariants ?? [];
    if (current.some((o) => o.id === id)) {
      setStatusFeedback('Esa opción ya existe en el producto.', 'error');
      return;
    }

    const nextOption: OptionVariant =
      parsedDelta !== 0 ? { id, label: trimmed, priceDelta: parsedDelta } : { id, label: trimmed };

    setDraft((prev) => ({
      ...prev,
      optionLabel: prev.optionLabel || 'Marca / Presentación',
      optionVariants: [...current, nextOption],
    }));
    setOptionInput('');
    setOptionDeltaInput('');
    if (feedbackKind === 'error') setStatusFeedback('');
  };

  const handleAddSpec = () => {
    const label = specLabelInput.trim();
    const value = specValueInput.trim();
    if (!label || !value) return;

    setDraft((prev) => {
      const current: ProductSpec[] = prev.specs ?? [];
      const existingIndex = current.findIndex(
        (item) => item.label.trim().toLowerCase() === label.toLowerCase(),
      );
      if (existingIndex >= 0) {
        const updated = [...current];
        updated[existingIndex] = { label, value };
        return { ...prev, specs: updated };
      }
      return { ...prev, specs: [...current, { label, value }] };
    });
    setSpecLabelInput('');
    setSpecValueInput('');
    if (feedbackKind === 'error') setStatusFeedback('');
  };

  const handleAddTag = () => {
    const rawParts = tagInput
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (rawParts.length === 0) return;

    setDraft((prev) => {
      const current = prev.tags ?? [];
      const seen = new Set(current.map((t) => t.toLowerCase()));
      const additions = rawParts.filter((part) => {
        const key = part.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return { ...prev, tags: [...current, ...additions] };
    });
    setTagInput('');
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!canEdit || saving) return;

    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setStatusFeedback('Ingresa el nombre del producto antes de guardar.', 'error');
      return;
    }

    const normalizedPriceRaw = priceInput.trim().replace(',', '.');
    const parsedPrice = Number(normalizedPriceRaw);
    if (!normalizedPriceRaw || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setStatusFeedback('Ingresa un precio válido mayor o igual a 0.', 'error');
      return;
    }
    const finalPrice = Math.round(parsedPrice * 100) / 100;

    const trimmedImage = draft.image.trim();
    if (!isSafeProductImageUrl(trimmedImage)) {
      setStatusFeedback(
        'Ingresa una URL https://, http:// o ruta relativa válida para la imagen.',
        'error',
      );
      return;
    }

    setSaving(true);
    setStatusFeedback('');
    try {
      const trimmedBrand = draft.brand.trim() || 'Varias marcas';
      const trimmedUnit = draft.unit.trim() || 'Unidad';
      const trimmedShortDesc = draft.shortDescription.trim() || trimmedName;
      const trimmedDescription = draft.description.trim() || trimmedShortDesc;
      const cleanedTags = (draft.tags ?? []).map((t) => t.trim()).filter(Boolean);
      const autoTags = [
        trimmedName.toLowerCase(),
        trimmedBrand.toLowerCase(),
        draft.category,
        ...(draft.optionVariants?.map((o) => o.label.toLowerCase()) ?? []),
      ];

      const mergedTags: string[] = [];
      const seenTags = new Set<string>();
      for (const tag of [...cleanedTags, ...autoTags]) {
        const key = tag.trim().toLowerCase();
        if (!key || seenTags.has(key)) continue;
        seenTags.add(key);
        mergedTags.push(tag.trim());
      }

      const cleanedSpecs = (draft.specs ?? [])
        .map((spec) => ({ label: spec.label.trim(), value: spec.value.trim() }))
        .filter((spec) => spec.label && spec.value);

      const normalizedProduct: Product = {
        ...draft,
        name: trimmedName,
        brand: trimmedBrand,
        price: finalPrice,
        unit: trimmedUnit,
        shortDescription: trimmedShortDesc,
        description: trimmedDescription,
        image: trimmedImage,
        imageAlt: draft.imageAlt.trim() || trimmedName,
        badge: draft.badge?.trim() || undefined,
        optionLabel: draft.optionLabel?.trim() || undefined,
        specs: cleanedSpecs,
        tags: mergedTags,
      };

      await onSaveProduct(normalizedProduct, isEditingExisting);

      const previousSavedImage = editingOriginalImageRef.current;
      cleanupPendingUploads(normalizedProduct.image || undefined);
      if (isEditingExisting && previousSavedImage && previousSavedImage !== normalizedProduct.image) {
        void deleteProductImage(previousSavedImage);
      }

      setSelectedCategory(normalizedProduct.category);
      loadEmptyDraft(normalizedProduct.category, true);
      setStatusFeedback(
        isEditingExisting
          ? 'Producto actualizado correctamente.'
          : 'Nuevo producto agregado al catálogo.',
      );
    } catch (error) {
      setStatusFeedback(
        error instanceof Error ? error.message : 'No se pudo guardar el producto.',
        'error',
      );
    } finally {
      setSaving(false);
    }
  };

  const selectSection = (next: AdminSection) => {
    setSection(next);
    setIsSidebarOpen(false);
  };

  const activeSection = ADMIN_SECTIONS.find((item) => item.id === section) ?? ADMIN_SECTIONS[0];

  const dirtyBanner = pendingAction && (
    <div className="cms-dirty-banner" role="alert">
      <span>Tienes cambios sin guardar en este producto. ¿Qué deseas hacer?</span>
      <div className="cms-row-actions">
        <button
          ref={keepEditingButtonRef}
          type="button"
          className="button button-ghost"
          onClick={() => setPendingAction(null)}
        >
          Seguir editando
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={() => executeGuardAction(pendingAction)}
        >
          Descartar cambios
        </button>
      </div>
    </div>
  );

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
            onChange={(event) =>
              runGuardedAction({
                type: 'selectCategory',
                category: event.target.value as CategoryId,
              })
            }
          >
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label} ({products.filter((p) => p.category === cat.id).length})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cms-product-search" className="field-label">
            Buscar en categoría
          </label>
          <input
            id="cms-product-search"
            type="search"
            className="field-input"
            value={productSearch}
            onChange={(event) => setProductSearch(event.currentTarget.value)}
            placeholder="Nombre o marca…"
          />
        </div>

        <button
          type="button"
          className="button button-primary"
          disabled={!canEdit || saving}
          onClick={() => runGuardedAction({ type: 'newProduct' })}
        >
          <StoreIcon name="plus" size={18} />
          <span>Nuevo producto</span>
        </button>
      </div>

      {dirtyBanner}

      <div className="cms-layout">
        <div className="cms-list-panel cms-card">
          <h3>Productos en esta categoría ({productsInCategory.length})</h3>
          {productsInCategory.length === 0 && (
            <p className="cms-empty">
              {productSearch.trim()
                ? `No hay productos que coincidan con «${productSearch.trim()}».`
                : 'Aún no hay productos en esta categoría.'}
            </p>
          )}
          <ul className="cms-product-list">
            {productsInCategory.map((item) => (
              <li key={item.id} className="cms-product-row">
                <div>
                  <div className="cms-product-name">{item.name}</div>
                  <div className="cms-product-meta">
                    {formatPrice(item.price)} · {item.brand} · {item.colorVariants?.length ?? 0}{' '}
                    colores
                  </div>
                </div>
                {pendingDeleteId === item.id ? (
                  <div className="cms-delete-confirm" role="group" aria-label={`Confirmar eliminación de ${item.name}`}>
                    <span>¿Eliminar «{item.name}»?</span>
                    <div className="cms-row-actions">
                      <button
                        type="button"
                        className="text-link cms-danger"
                        disabled={!canEdit || saving}
                        onClick={() => void handleConfirmDelete(item)}
                      >
                        {saving ? 'Eliminando…' : 'Confirmar'}
                      </button>
                      <button
                        type="button"
                        className="text-link"
                        disabled={saving}
                        onClick={() => setPendingDeleteId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="cms-row-actions">
                    <button
                      type="button"
                      className="text-link"
                      disabled={!canEdit || saving}
                      onClick={() => runGuardedAction({ type: 'editProduct', product: item })}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="text-link cms-danger"
                      disabled={!canEdit || saving}
                      onClick={() => setPendingDeleteId(item.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                )}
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
                type="text"
                inputMode="decimal"
                className="field-input"
                value={priceInput}
                onChange={(e) => setPriceInput(e.currentTarget.value)}
                placeholder="5.00"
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

            <div className="form-field">
              <label htmlFor="cms-badge" className="field-label">
                Insignia / etiqueta
              </label>
              <input
                id="cms-badge"
                type="text"
                className="field-input"
                value={draft.badge ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, badge: e.target.value }))}
                placeholder="Ej. Más pedido, Escolar, Oferta"
              />
            </div>

            <div className="form-field cms-field-wide">
              <label htmlFor="cms-image" className="field-label">
                Imagen del producto
              </label>
              <input
                id="cms-image"
                type="text"
                inputMode="url"
                className="field-input"
                value={draft.image}
                onChange={(e) => setDraft((prev) => ({ ...prev, image: e.target.value }))}
                placeholder="https://… o images/productos/archivo.webp"
              />
              <ImageUploader
                key={draft.id}
                inputId="cms-image-file"
                disabled={!canEdit || saving}
                onUploaded={(url) => {
                  pendingUploadedUrlsRef.current.add(url);
                  setDraft((prev) => {
                    if (
                      prev.image &&
                      prev.image !== url &&
                      pendingUploadedUrlsRef.current.has(prev.image)
                    ) {
                      pendingUploadedUrlsRef.current.delete(prev.image);
                      void deleteProductImage(prev.image);
                    }
                    return { ...prev, image: url };
                  });
                }}
              />
            </div>

            <div className="form-field cms-field-wide">
              <label htmlFor="cms-image-alt" className="field-label">
                Texto alternativo de la foto
              </label>
              <input
                id="cms-image-alt"
                type="text"
                className="field-input"
                value={draft.imageAlt}
                onChange={(e) => setDraft((prev) => ({ ...prev, imageAlt: e.target.value }))}
                placeholder="Ej. Cuaderno espiralado A4 de tapa dura sobre mesa"
              />
            </div>
          </div>

          {draft.image && isSafeProductImageUrl(draft.image) && (
            <div className="cms-image-preview">
              <ProductImage
                src={draft.image}
                alt={draft.imageAlt || draft.name || 'Vista previa del producto'}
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
            <label htmlFor="cms-description" className="field-label">
              Descripción en la ficha
            </label>
            <textarea
              id="cms-description"
              className="field-input field-textarea"
              rows={3}
              value={draft.description}
              onChange={(event) =>
                setDraft((current) => ({ ...current, description: event.target.value }))
              }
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

            {customColors.length > 0 && (
              <div className="cms-chip-list" aria-label="Colores personalizados">
                {customColors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className="color-chip-btn is-active cms-chip-remove"
                    aria-label={`Quitar color ${color.name}`}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        colorVariants: (prev.colorVariants ?? []).filter(
                          (item) => item.id !== color.id,
                        ),
                      }))
                    }
                  >
                    <span
                      className="inline-swatch"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span>{color.name} ×</span>
                  </button>
                ))}
              </div>
            )}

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
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomColor();
                  }
                }}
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
            <label htmlFor="cms-option-label" className="field-label">
              Opciones de marca o formato (título del selector)
            </label>
            <input
              id="cms-option-label"
              type="text"
              className="field-input"
              value={draft.optionLabel ?? ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, optionLabel: e.target.value }))}
              placeholder="Ej. Marca / Presentación"
            />
            <div className="cms-inline-pair">
              <input
                type="text"
                className="field-input"
                value={optionInput}
                onChange={(e) => setOptionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOptionVariant();
                  }
                }}
                aria-label="Nombre de la opción de marca o formato"
                placeholder="Ej. Formato A4"
              />
              <input
                type="text"
                inputMode="decimal"
                className="field-input"
                value={optionDeltaInput}
                onChange={(e) => setOptionDeltaInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddOptionVariant();
                  }
                }}
                aria-label="Ajuste de precio en soles"
                placeholder="Ajuste S/ (ej. 1.50)"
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
              <div className="cms-chip-list">
                {draft.optionVariants?.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="color-chip-btn is-active cms-chip-remove"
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
                    <span>
                      {opt.label}
                      {opt.priceDelta
                        ? ` (${opt.priceDelta > 0 ? '+' : ''}${formatPrice(opt.priceDelta)})`
                        : ''}{' '}
                      ×
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="form-field">
            <span className="field-label">Especificaciones técnicas</span>
            <div className="cms-inline-pair">
              <input
                type="text"
                className="field-input"
                value={specLabelInput}
                onChange={(e) => setSpecLabelInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSpec();
                  }
                }}
                aria-label="Nombre de especificación"
                placeholder="Ej. Gramaje"
              />
              <input
                type="text"
                className="field-input"
                value={specValueInput}
                onChange={(e) => setSpecValueInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSpec();
                  }
                }}
                aria-label="Valor de especificación"
                placeholder="Ej. 75 g"
              />
              <button type="button" className="button button-ghost" onClick={handleAddSpec}>
                Añadir detalle
              </button>
            </div>
            {(draft.specs?.length ?? 0) > 0 && (
              <ul className="cms-spec-list">
                {draft.specs.map((spec) => (
                  <li key={spec.label} className="cms-spec-row">
                    <span>
                      <strong>{spec.label}:</strong> {spec.value}
                    </span>
                    <button
                      type="button"
                      className="text-link cms-danger"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          specs: (prev.specs ?? []).filter((s) => s.label !== spec.label),
                        }))
                      }
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="form-field">
            <span className="field-label">Etiquetas de búsqueda</span>
            <div className="cms-inline-adder">
              <input
                type="text"
                className="field-input"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                aria-label="Etiqueta de búsqueda"
                placeholder="Ej. escolar, examen, kraft"
              />
              <button type="button" className="button button-ghost" onClick={handleAddTag}>
                Añadir etiqueta
              </button>
            </div>
            {(draft.tags?.length ?? 0) > 0 && (
              <div className="cms-chip-list">
                {draft.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="color-chip-btn is-active cms-chip-remove"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        tags: (prev.tags ?? []).filter((t) => t !== tag),
                      }))
                    }
                    title="Clic para quitar etiqueta"
                  >
                    <span>{tag} ×</span>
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
              onChange={(event) =>
                setDraft((current) => ({ ...current, featured: event.target.checked }))
              }
            />
            <span>Mostrar en la selección del mostrador</span>
          </label>

          {feedback && (
            <p
              className={feedbackKind === 'error' ? 'field-error' : 'ticket-status'}
              role={feedbackKind === 'error' ? 'alert' : 'status'}
            >
              {feedback}
            </p>
          )}

          <div className="cms-form-actions">
            <button type="submit" className="button button-primary" disabled={!canEdit || saving}>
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
                disabled={saving}
                onClick={() => runGuardedAction({ type: 'cancelEdit' })}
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
              onClick={() =>
                runGuardedAction({ type: 'openCategoryAndProducts', category: cat.id })
              }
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
      <ImageUploader inputId="cms-images-file" variant="standalone" disabled={!canEdit} />
    </div>
  );

  const statusSection = (
    <div className="cms-status-grid">
      <div className="cms-card">
        <h3>Conexión con Supabase</h3>
        <p
          role="status"
          className={catalogSource === 'supabase' ? 'cms-status-ok' : 'cms-status-warn'}
        >
          {isCatalogLoading
            ? 'Cargando catálogo…'
            : catalogSource === 'supabase'
              ? 'Conectado: los cambios se guardan en el catálogo en línea.'
              : 'Sin conexión al catálogo en línea.'}
        </p>
        <p className="cms-product-meta">{products.length} productos en el catálogo.</p>
        <button
          type="button"
          className="button button-ghost"
          disabled={isCatalogLoading}
          onClick={onRetry}
        >
          <AdminIcon name="refresh" size={18} />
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
          onClick={() => runGuardedAction({ type: 'signOut' })}
        >
          <AdminIcon name="logOut" size={18} />
          <span>Cerrar sesión</span>
        </button>
        {authFeedback && <p role="alert">{authFeedback}</p>}
      </div>
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      className={`cms-dialog${showAppShell ? ' cms-dialog--app' : ''}`}
      aria-labelledby="cms-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (isSidebarOpen) {
          closeMobileSidebar();
          return;
        }
        runGuardedAction({ type: 'close' });
      }}
    >
      {showAppShell ? (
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
                      <AdminIcon name={item.icon} size={18} />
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

          <div className="cms-main" inert={isSidebarOpen || undefined}>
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
                <AdminIcon name="menu" size={18} />
              </button>
              <h2 id="cms-modal-title" className="cms-topbar-title">
                {activeSection.title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                className="dialog-close"
                onClick={() => runGuardedAction({ type: 'close' })}
                aria-label="Cerrar panel de administración"
              >
                <StoreIcon name="close" size={18} />
              </button>
            </header>
            <div className="cms-content">
              {isCatalogLoading && (
                <p className="cms-status-banner" role="status">
                  Actualizando catálogo en línea… La edición se habilita al completar la carga.
                </p>
              )}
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
              <h2 id="cms-modal-title" className="drawer-title">
                Administración del catálogo
              </h2>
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

          {!isSupabaseConfigured && (
            <p role="status">El panel se habilita al configurar Supabase.</p>
          )}
          {isSupabaseConfigured && (
            <div className="cms-form">
              {session === undefined && <p role="status">Comprobando sesión…</p>}
              {session === null && (
                <form className="cms-login-form" onSubmit={handleSignIn}>
                  <div className="form-field">
                    <label className="field-label" htmlFor="cms-email">
                      Correo de administrador
                    </label>
                    <input
                      className="field-input"
                      id="cms-email"
                      name="email"
                      type="email"
                      autoComplete="username"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="field-label" htmlFor="cms-password">
                      Contraseña
                    </label>
                    <input
                      className="field-input"
                      id="cms-password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                    />
                  </div>
                  <button type="submit" className="button button-primary" disabled={authPending}>
                    {authPending ? 'Iniciando sesión…' : 'Iniciar sesión'}
                  </button>
                </form>
              )}
              {session && (
                <div className="cms-panel-bar">
                  <p>
                    {isAdmin
                      ? session.user.email
                      : 'Esta cuenta no tiene acceso al CMS de Copias Gela.'}
                  </p>
                  <button
                    type="button"
                    className="button button-ghost"
                    disabled={authPending || saving}
                    onClick={() => void performSignOut()}
                  >
                    Cerrar sesión
                  </button>
                </div>
              )}
              {authFeedback && <p role="alert">{authFeedback}</p>}
            </div>
          )}

          {isAdmin && !canEdit && (
            <div className="cms-panel-bar">
              <p role="status">
                {isCatalogLoading
                  ? 'Cargando catálogo…'
                  : 'No se pudo conectar al catálogo de Supabase.'}
              </p>
              {!isCatalogLoading && (
                <button type="button" className="button button-ghost" onClick={onRetry}>
                  Reintentar
                </button>
              )}
            </div>
          )}
        </>
      )}
    </dialog>
  );
}
