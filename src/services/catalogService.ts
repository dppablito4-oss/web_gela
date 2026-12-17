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
  created_at?: string;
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
  };
}

function readCatalogCache(): Product[] | null {
  try {
    const raw = window.localStorage.getItem(CLOUD_CATALOG_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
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

    if (error) {
      const cached = readCatalogCache();
      return cached ? { products: cached, source: 'cache' } : { products: [], source: 'unavailable' };
    }
    products.push(...(data as SupabaseProductRow[]).map(fromSupabaseRow));
    if (data.length < pageSize) break;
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
  const { data, error } = await operation.select('*').single();
  if (error) throw new Error(`No se pudo guardar en Supabase: ${error.message}`);
  return fromSupabaseRow(data as SupabaseProductRow);
}

export async function deleteProductRecord(productId: string): Promise<void> {
  if (!supabase) throw new Error('El catálogo de Supabase no está configurado.');

  const { error } = await supabase.from(PRODUCTS_TABLE).delete().eq('id', productId).select('id').single();
  if (error) throw new Error(`No se pudo eliminar en Supabase: ${error.message}`);
}
