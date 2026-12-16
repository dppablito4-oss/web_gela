import { PRODUCTS as DEFAULT_PRODUCTS } from '../data/products';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ColorVariant, OptionVariant, Product, ProductSpec } from '../types/product';

const LOCAL_CATALOG_KEY = 'copias-gela-cms-products-v1';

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
}

function fromSupabaseRow(row: SupabaseProductRow): Product {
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
    featured: row.featured,
    badge: row.badge ?? undefined,
    specs: Array.isArray(row.specs) ? row.specs : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    colorVariants: Array.isArray(row.color_variants) ? row.color_variants : [],
    optionVariants: Array.isArray(row.option_variants) ? row.option_variants : [],
    optionLabel: row.option_label ?? undefined,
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

function readLocalCatalog(): Product[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_CATALOG_KEY);
    if (!raw) return DEFAULT_PRODUCTS;
    const parsed = JSON.parse(raw) as Product[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

function writeLocalCatalog(products: Product[]): void {
  try {
    window.localStorage.setItem(LOCAL_CATALOG_KEY, JSON.stringify(products));
  } catch {
    // Ignora si el almacenamiento está restringido
  }
}

export async function fetchCatalogProducts(): Promise<{
  products: Product[];
  source: 'supabase' | 'local';
  error?: string;
}> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && data && data.length > 0) {
      return {
        products: (data as SupabaseProductRow[]).map(fromSupabaseRow),
        source: 'supabase',
      };
    }

    if (error) {
      return {
        products: readLocalCatalog(),
        source: 'local',
        error: `No se pudo leer Supabase (${error.message}). Se muestra el catálogo local.`,
      };
    }
  }

  return {
    products: readLocalCatalog(),
    source: 'local',
  };
}

export async function saveProductRecord(
  product: Product,
  currentProducts: Product[],
): Promise<{ products: Product[]; savedTo: 'supabase' | 'local'; error?: string }> {
  const exists = currentProducts.some((item) => item.id === product.id);
  const nextProducts = exists
    ? currentProducts.map((item) => (item.id === product.id ? product : item))
    : [product, ...currentProducts];

  writeLocalCatalog(nextProducts);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').upsert(toSupabaseRow(product));
    if (error) {
      return {
        products: nextProducts,
        savedTo: 'local',
        error: `Guardado localmente, pero falló Supabase: ${error.message}`,
      };
    }
    return { products: nextProducts, savedTo: 'supabase' };
  }

  return { products: nextProducts, savedTo: 'local' };
}

export async function deleteProductRecord(
  productId: string,
  currentProducts: Product[],
): Promise<{ products: Product[]; savedTo: 'supabase' | 'local'; error?: string }> {
  const nextProducts = currentProducts.filter((item) => item.id !== productId);
  writeLocalCatalog(nextProducts);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', productId);
    if (error) {
      return {
        products: nextProducts,
        savedTo: 'local',
        error: `Eliminado localmente, pero falló Supabase: ${error.message}`,
      };
    }
    return { products: nextProducts, savedTo: 'supabase' };
  }

  return { products: nextProducts, savedTo: 'local' };
}

export function resetLocalCatalog(): Product[] {
  writeLocalCatalog(DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}
