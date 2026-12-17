import { describe, expect, it } from 'vitest';
import { PRODUCT_IMAGES_BUCKET, extractStorageObjectPath } from '../../services/imageStorageService';
import { createSafeId, isSafeProductImageUrl, toVariantSlug } from '../adminHelpers';
import {
  fitWithin,
  formatBytes,
  isAcceptedImageFile,
  isAcceptedImageType,
  normalizeImageMimeType,
} from '../compressImage';

describe('compressImage helpers', () => {
  it('acepta JPEG/JPG, PNG y WebP e infiere MIME por extensión cuando falta file.type', () => {
    expect(isAcceptedImageType('image/jpeg')).toBe(true);
    expect(isAcceptedImageType('image/jpg')).toBe(true);
    expect(isAcceptedImageType('image/png')).toBe(true);
    expect(isAcceptedImageType('image/webp')).toBe(true);
    expect(isAcceptedImageType('image/svg+xml')).toBe(false);

    expect(normalizeImageMimeType('image/jpg')).toBe('image/jpeg');
    expect(normalizeImageMimeType('', 'Cuaderno.JPG')).toBe('image/jpeg');
    expect(normalizeImageMimeType('', 'foto.webp')).toBe('image/webp');
    expect(normalizeImageMimeType('', 'archivo.pdf')).toBeNull();

    expect(isAcceptedImageFile({ type: '', name: 'producto.jpeg' })).toBe(true);
    expect(isAcceptedImageFile({ type: 'application/pdf', name: 'doc.pdf' })).toBe(false);
  });

  it('formatea tamaños en B, KB y MB', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(2048)).toBe('2.0 KB');
    expect(formatBytes(20480)).toBe('20 KB');
    expect(formatBytes(5 * 1024 * 1024)).toBe('5.00 MB');
  });

  it('redimensiona manteniendo proporción sin ampliar imágenes pequeñas', () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600, resized: false });
    expect(fitWithin(3200, 1600)).toEqual({ width: 1600, height: 800, resized: true });
    expect(fitWithin(1200, 2400)).toEqual({ width: 800, height: 1600, resized: true });
  });
});

describe('imageStorageService & adminHelpers', () => {
  it('extrae rutas seguras del bucket público de Supabase y rechaza orígenes externos o traversal', () => {
    const supabaseUrl = 'https://demo.supabase.co';
    const valid = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/products/2026/foto%201.webp`;
    expect(extractStorageObjectPath(valid, supabaseUrl)).toBe('products/2026/foto 1.webp');

    const wrongHost = `https://otro-sitio.com/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/products/a.webp`;
    expect(extractStorageObjectPath(wrongHost, supabaseUrl)).toBeNull();

    const traversal = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/products/../secret.webp`;
    expect(extractStorageObjectPath(traversal, supabaseUrl)).toBeNull();

    const encodedTraversal = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/products/%2e%2e/secret.webp`;
    expect(extractStorageObjectPath(encodedTraversal, supabaseUrl)).toBeNull();
  });

  it('valida URLs y rutas relativas permitidas para imágenes de productos', () => {
    expect(isSafeProductImageUrl('')).toBe(true);
    expect(isSafeProductImageUrl('images/productos/cuaderno.webp')).toBe(true);
    expect(isSafeProductImageUrl('/images/productos/cuaderno.webp')).toBe(true);
    expect(isSafeProductImageUrl('https://demo.supabase.co/foto.webp')).toBe(true);
    expect(isSafeProductImageUrl('http://127.0.0.1:4173/images/a.png')).toBe(true);

    expect(isSafeProductImageUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeProductImageUrl('data:text/html,<svg>')).toBe(false);
    expect(isSafeProductImageUrl('//evil.example/img.png')).toBe(false);
    expect(isSafeProductImageUrl('../secreto.png')).toBe(false);
  });

  it('genera slugs limpios e IDs únicos seguros', () => {
    expect(toVariantSlug('  Azul Eléctrico!  ')).toBe('azul-electrico');
    expect(toVariantSlug('---Tamaño A4---')).toBe('tamano-a4');

    const id1 = createSafeId('prod');
    const id2 = createSafeId('prod');
    expect(id1.startsWith('prod-')).toBe(true);
    expect(id1).not.toBe(id2);
  });
});
