import { supabase } from '../lib/supabase';
import { createSafeId } from '../utils/adminHelpers';
import { normalizeImageMimeType } from '../utils/compressImage';

export const PRODUCT_IMAGES_BUCKET = 'product-images';

const PUBLIC_OBJECT_PREFIX = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`;

/** Extrae la ruta interna del objeto en el bucket público `product-images` si la URL pertenece a él. */
export function extractStorageObjectPath(
  publicUrl: string,
  expectedSupabaseUrl: string = String(import.meta.env.VITE_SUPABASE_URL ?? ''),
): string | null {
  const trimmed = publicUrl.trim();
  if (!trimmed) return null;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(trimmed);
  } catch {
    return null;
  }

  if (expectedSupabaseUrl.trim()) {
    try {
      const expectedOrigin = new URL(expectedSupabaseUrl).origin;
      if (parsedUrl.origin !== expectedOrigin) return null;
    } catch {
      return null;
    }
  }

  const rawBucketIndex = trimmed.indexOf(PUBLIC_OBJECT_PREFIX);
  if (rawBucketIndex === -1) return null;
  const rawSegment = trimmed.slice(rawBucketIndex + PUBLIC_OBJECT_PREFIX.length).split(/[?#]/)[0];

  const markerIndex = parsedUrl.pathname.indexOf(PUBLIC_OBJECT_PREFIX);
  if (markerIndex === -1) return null;
  const rawPath = parsedUrl.pathname.slice(markerIndex + PUBLIC_OBJECT_PREFIX.length);
  if (!rawPath || !rawSegment) return null;

  try {
    const decodedRaw = decodeURIComponent(rawSegment);
    const decoded = decodeURIComponent(rawPath);
    if (decodedRaw.split('/').some((seg) => seg === '..' || seg === '.')) return null;
    if (!decoded || decoded.startsWith('/') || decoded.includes('\\')) return null;
    if (decoded.split('/').some((seg) => seg === '..' || seg === '.')) return null;
    return decoded;
  } catch {
    return null;
  }
}

/** Sube una imagen (ya optimizada) al bucket público y devuelve su URL pública. */
export async function uploadProductImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase no está configurado.');

  const contentType = normalizeImageMimeType(file.type, file.name) ?? 'image/jpeg';
  const extension = contentType === 'image/webp' ? 'webp' : contentType === 'image/png' ? 'png' : 'jpg';
  const path = `products/${new Date().getFullYear()}/${createSafeId()}.${extension}`;

  const { error } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).upload(path, file, {
    contentType,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);

  return supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Elimina de forma segura una imagen previa o huérfana del bucket `product-images`. */
export async function deleteProductImage(publicUrl: string): Promise<void> {
  if (!supabase) return;
  const objectPath = extractStorageObjectPath(publicUrl);
  if (!objectPath) return;

  try {
    const { error } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([objectPath]);
    if (error) {
      console.warn('No se pudo eliminar la imagen previa en Storage:', error.message);
    }
  } catch (error) {
    console.warn('Error al limpiar la imagen previa en Storage:', error);
  }
}
