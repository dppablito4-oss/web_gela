import { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_PRODUCTS } from '../data/demoCatalog';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  cacheCatalogProducts,
  deleteProductRecord,
  fetchCatalogProducts,
  saveProductRecord,
  type CatalogSnapshot,
} from '../services/catalogService';
import type { Product } from '../types/product';

export function useCatalog() {
  const [catalog, setCatalog] = useState<CatalogSnapshot>(() => isSupabaseConfigured
    ? { source: 'unavailable', products: [] }
    : { source: 'demo', products: DEMO_PRODUCTS });
  const [isCatalogLoading, setIsCatalogLoading] = useState(isSupabaseConfigured);
  const requestRef = useRef<AbortController | null>(null);

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setIsCatalogLoading(true);
    try {
      const snapshot = await fetchCatalogProducts(request.signal);
      if (!request.signal.aborted) setCatalog(snapshot);
    } catch {
      if (!request.signal.aborted) {
        setCatalog((current) => current.source === 'supabase'
          ? { ...current, source: 'cache' }
          : current);
      }
    } finally {
      if (!request.signal.aborted) setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
    return () => requestRef.current?.abort();
  }, [refreshCatalog]);

  useEffect(() => {
    if (catalog.source === 'supabase') cacheCatalogProducts(catalog.products);
  }, [catalog]);

  async function saveProduct(product: Product, editingExisting: boolean) {
    const saved = await saveProductRecord(product, editingExisting);
    setCatalog((current) => ({
      ...current,
      products: editingExisting
        ? current.products.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current.products],
    }));
  }

  async function deleteProduct(productId: string) {
    await deleteProductRecord(productId);
    setCatalog((current) => ({
      ...current,
      products: current.products.filter((item) => item.id !== productId),
    }));
  }

  return { catalog, isCatalogLoading, refreshCatalog, saveProduct, deleteProduct };
}
