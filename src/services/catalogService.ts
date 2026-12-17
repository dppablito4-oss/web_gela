import { supabase } from '../lib/supabase';
import type { ColorVariant, OptionVariant, Product, ProductSpec } from '../types/product';

const CLOUD_CATALOG_KEY = `copias-gela-catalog:${import.meta.env.VITE_SUPABASE_URL}`;
const PRODUCTS_TABLE = 'copias_gela_products';

export interface CatalogSnapshot {
  products: Product[];
  source: 'supabase' | 'cache' | 'demo' | 'unavailable';
}

interface SupabaseProductRow {
  id: string;
  name: string;
  category: Product['category'];
  brand: string;
  price: number | string;
  unit: string;
  short_description: string;
  description: string;
  image: string;
  image_alt: string;
  in_stock: boolean;
  featured: boolean;
  badge: string | null;
  specs: ProductSpec[] | null;
  tags: string[] | null;
  color_variants: ColorVariant[] | null;
  option_variants: OptionVariant[] | null;
  option_label: string | null;
  updated_at?: string;
  created_at?: string;
}

class CatalogServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CatalogServiceError';
  }
}

function formatCatalogError(
  action: 'guardar' | 'eliminar',
  error: { code?: string; message?: string },
): CatalogServiceError {
  const code = error.code ?? '';
  const message = error.message ?? '';
  const lower = message.toLowerCase();

  if (code === '42501' || lower.includes('row-level security') || lower.includes('permission denied')) {
    return new CatalogServiceError('No tienes permisos de administrador para realizar esta acción.');
  }
  if (code === '23505' || lower.includes('duplicate key')) {
    return new CatalogServiceError('Ya existe un producto con ese identificador.');
  }
  if (code === '23503' || lower.includes('foreign key')) {
    return new CatalogServiceError('La categoría seleccionada no existe en la base de datos.');
  }
  if (code === '22P02' || code === '23514') {
    return new CatalogServiceError(
      'Algunos datos del producto no tienen un formato válido (revisa precio y campos obligatorios).',
    );
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('fetch')) {
    return new CatalogServiceError('Sin conexión con Supabase. Verifica tu internet e inténtalo de nuevo.');
  }

  return new CatalogServiceError(`No se pudo ${action} en Supabase: ${message || 'error inesperado'}.`);
}

function fromSupabaseRow(row: SupabaseProductRow): Product {
  const options = Array.isArray(row.option_variants) ? row.option_variants : [];
  const optionLabel = row.option_label ?? undefined;
  const publishedAt = Date.parse(row.created_at ?? '');
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    brand: row.brand,
    price: Number(row.price),
    unit: row.unit,
    shortDescription: row.short_description,
    description: row.description,
    image: row.image,
    imageAlt: row.image_alt || row.name,
    inStock: row.in_stock,
    isNew: publishedAt >= Date.now() - 30 * 86_400_000,
    featured: row.featured,
    badge: row.badge ?? undefined,
    specs: Array.isArray(row.specs) ? row.specs : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    colorVariants: Array.isArray(row.color_variants) ? row.color_variants : [],
    optionVariants: options,
    optionLabel,
    sizeOptions: options,
    sizeLabel: optionLabel,
    sizeFacets: options.map((option) => option.label),
  };
}

function toSupabaseRow(product: Product): SupabaseProductRow {
  return {
    id: product.id,
    name: product.name,
    category: product.category,
    brand: product.brand,
    price: product.price,
    unit: product.unit,
    short_description: product.shortDescription,
    description: product.description,
    image: product.image,
    image_alt: product.imageAlt || product.name,
    in_stock: product.inStock,
    featured: Boolean(product.featured),
    badge: product.badge ?? null,
    specs: product.specs ?? [],
    tags: product.tags ?? [],
    color_variants: product.colorVariants ?? [],
    option_variants: product.optionVariants ?? [],
    option_label: product.optionLabel ?? null,
    updated_at: new Date().toISOString(),
  };
}

function normalizeCachedProduct(item: unknown): Product | null {
  if (!item || typeof item !== 'object') return null;
  const candidate = item as Partial<Product>;
  if (
    typeof candidate.id !== 'string' ||
    !candidate.id ||
    typeof candidate.name !== 'string' ||
    !candidate.name ||
    typeof candidate.category !== 'string' ||
    !candidate.category
  ) {
    return null;
  }

  return {
    ...(candidate as Product),
    brand: typeof candidate.brand === 'string' ? candidate.brand : 'Varias marcas',
    price: Number.isFinite(Number(candidate.price)) ? Number(candidate.price) : 0,
    unit: typeof candidate.unit === 'string' && candidate.unit ? candidate.unit : 'Unidad',
    shortDescription: typeof candidate.shortDescription === 'string' ? candidate.shortDescription : '',
    description: typeof candidate.description === 'string' ? candidate.description : '',
    image: typeof candidate.image === 'string' ? candidate.image : '',
    imageAlt: typeof candidate.imageAlt === 'string' && candidate.imageAlt ? candidate.imageAlt : candidate.name,
    inStock: typeof candidate.inStock === 'boolean' ? candidate.inStock : true,
    specs: Array.isArray(candidate.specs) ? candidate.specs : [],
    tags: Array.isArray(candidate.tags) ? candidate.tags : [],
    colorVariants: Array.isArray(candidate.colorVariants) ? candidate.colorVariants : [],
    optionVariants: Array.isArray(candidate.optionVariants) ? candidate.optionVariants : [],
    sizeOptions: Array.isArray(candidate.sizeOptions) ? candidate.sizeOptions : [],
    sizeFacets: Array.isArray(candidate.sizeFacets) ? candidate.sizeFacets : [],
  };
}

function readCatalogCache(): Product[] | null {
  try {
    const raw = window.localStorage.getItem(CLOUD_CATALOG_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .map(normalizeCachedProduct)
      .filter((item): item is Product => item !== null);
  } catch {
    return null;
  }
}

export function cacheCatalogProducts(products: Product[]): void {
  try {
    window.localStorage.setItem(CLOUD_CATALOG_KEY, JSON.stringify(products));
  } catch {
    // Ignora si el almacenamiento está restringido.
  }
}

export async function fetchCatalogProducts(signal: AbortSignal): Promise<CatalogSnapshot> {
  if (!supabase) throw new Error('El catálogo de Supabase no está configurado.');

  const pageSize = 500;
  const products: Product[] = [];
  for (let start = 0; !signal.aborted; start += pageSize) {
    const { data, error } = await supabase
      .from(PRODUCTS_TABLE)
      .select('*')
      .order('created_at')
      .order('id')
      .range(start, start + pageSize - 1)
      .abortSignal(signal);

    if (signal.aborted) {
      throw new DOMException('Solicitud cancelada', 'AbortError');
    }

    if (error) {
      const cached = readCatalogCache();
      return cached ? { products: cached, source: 'cache' } : { products: [], source: 'unavailable' };
    }
    products.push(...(data as SupabaseProductRow[]).map(fromSupabaseRow));
    if (data.length < pageSize) break;
  }

  if (signal.aborted) {
    throw new DOMException('Solicitud cancelada', 'AbortError');
  }

  return { products, source: 'supabase' };
}

export async function saveProductRecord(
  product: Product,
  editingExisting: boolean,
): Promise<Product> {
  if (!supabase) throw new Error('El catálogo de Supabase no está configurado.');

  const table = supabase.from(PRODUCTS_TABLE);
  const row = toSupabaseRow(product);
  const operation = editingExisting ? table.update(row).eq('id', product.id) : table.insert(row);
  try {
    const { data, error } = await operation.select('*').single();
    if (error) throw formatCatalogError('guardar', error);
    return fromSupabaseRow(data as SupabaseProductRow);
  } catch (error) {
    if (error instanceof CatalogServiceError) throw error;
    throw formatCatalogError('guardar', {
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

export async function deleteProductRecord(productId: string): Promise<void> {
  if (!supabase) throw new Error('El catálogo de Supabase no está configurado.');

  try {
    const { error } = await supabase.from(PRODUCTS_TABLE).delete().eq('id', productId).select('id').single();
    if (error) throw formatCatalogError('eliminar', error);
  } catch (error) {
    if (error instanceof CatalogServiceError) throw error;
    throw formatCatalogError('eliminar', {
      message: error instanceof Error ? error.message : String(error),
    });
  }
}
