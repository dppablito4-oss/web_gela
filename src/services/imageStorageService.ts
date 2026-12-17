import { supabase } from '../lib/supabase';

export const PRODUCT_IMAGES_BUCKET = 'product-images';

/** Sube una imagen (ya optimizada) al bucket público y devuelve su URL pública. */
export async function uploadProductImage(file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase no está configurado.');

  const extension = file.type === 'image/webp' ? 'webp' : file.type === 'image/png' ? 'png' : 'jpg';
  const path = `products/${new Date().getFullYear()}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(PRODUCT_IMAGES_BUCKET).upload(path, file, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);

  return supabase.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl;
}
