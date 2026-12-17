/** Compresión de imágenes en el navegador antes de subirlas a Supabase Storage. */

export const MAX_IMAGE_SIDE = 1600;
export const WEBP_QUALITY = 0.8;
/** Peso máximo del archivo original que aceptamos procesar. */
export const MAX_INPUT_BYTES = 15 * 1024 * 1024;
/** Peso máximo permitido para subir al bucket `product-images` (5 MB). */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export type CanonicalImageMimeType = (typeof ACCEPTED_IMAGE_TYPES)[number];

const WEBP_QUALITIES = [WEBP_QUALITY, 0.65, 0.5] as const;
const JPEG_FALLBACK_QUALITIES = [0.82, 0.68, 0.55] as const;

export interface CompressionResult {
  /** Archivo listo para subir (WebP/JPEG optimizado o el original si no mejora). */
  file: File;
  originalBytes: number;
  finalBytes: number;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  /** Porcentaje ahorrado (0 si se conservó el original). */
  savedPercent: number;
  /** `true` si se generó un archivo recompuesto; `false` si se conservó el original. */
  optimized: boolean;
  /** Motivo por el que se conservó el original, si aplica. */
  note?: string;
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
}

export function normalizeImageMimeType(
  type: string,
  fileName?: string,
): CanonicalImageMimeType | null {
  const normalized = type.trim().toLowerCase();
  if (normalized === 'image/jpeg' || normalized === 'image/jpg') return 'image/jpeg';
  if (normalized === 'image/png') return 'image/png';
  if (normalized === 'image/webp') return 'image/webp';

  if (normalized === '' && fileName) {
    const match = /\.(jpe?g|png|webp)$/i.exec(fileName.trim());
    if (!match) return null;
    const ext = match[1].toLowerCase();
    if (ext === 'png') return 'image/png';
    if (ext === 'webp') return 'image/webp';
    return 'image/jpeg';
  }

  return null;
}

export function isAcceptedImageType(type: string): boolean {
  return normalizeImageMimeType(type) !== null;
}

export function isAcceptedImageFile(file: Pick<File, 'type' | 'name'>): boolean {
  return normalizeImageMimeType(file.type, file.name) !== null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/** Calcula el tamaño final: lado mayor de hasta `maxSide` px, sin ampliar y manteniendo proporción. */
export function fitWithin(
  width: number,
  height: number,
  maxSide: number = MAX_IMAGE_SIDE,
): { width: number; height: number; resized: boolean } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height, resized: false };
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    resized: true,
  };
}

async function decodeImage(file: File): Promise<DecodedImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close(),
      };
    } catch {
      // Continúa con el respaldo basado en <img>.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = 'async';
    image.src = url;
    await image.decode();
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      release: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    throw new Error('No se pudo leer la imagen. Prueba con otro archivo JPG, PNG o WebP.');
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

function replaceImageExtension(originalName: string, ext: 'webp' | 'jpg'): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  const slug = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'imagen'}.${ext}`;
}

function buildNormalizedOriginal(file: File, normalizedMime: CanonicalImageMimeType): File {
  if (file.type === normalizedMime) return file;
  return new File([file], file.name, {
    type: normalizedMime,
    lastModified: file.lastModified,
  });
}

function keepOriginal(
  file: File,
  width: number,
  height: number,
  note: string,
): CompressionResult {
  return {
    file,
    originalBytes: file.size,
    finalBytes: file.size,
    width,
    height,
    originalWidth: width,
    originalHeight: height,
    savedPercent: 0,
    optimized: false,
    note,
  };
}

/**
 * Redimensiona a un máximo de 1600 px y convierte a WebP (con fallback JPEG si no hay WebP).
 * Reduce progresivamente la calidad para ajustarse al límite de 5 MB del bucket de Storage.
 */
export async function compressImage(file: File): Promise<CompressionResult> {
  const normalizedMime = normalizeImageMimeType(file.type, file.name);
  if (!normalizedMime) {
    throw new Error('Formato no admitido. Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error(`La imagen pesa ${formatBytes(file.size)}. El máximo es ${formatBytes(MAX_INPUT_BYTES)}.`);
  }

  const normalizedOriginal = buildNormalizedOriginal(file, normalizedMime);
  const decoded = await decodeImage(normalizedOriginal);

  try {
    const { width, height, resized } = fitWithin(decoded.width, decoded.height);
    const canvas = document.createElement('canvas');
    try {
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) {
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error('La imagen optimizada supera el límite de 5 MB. Prueba con una foto más liviana.');
        }
        return keepOriginal(
          normalizedOriginal,
          decoded.width,
          decoded.height,
          'Se conservó el original: el navegador no pudo procesar la imagen.',
        );
      }

      context.imageSmoothingQuality = 'high';
      context.drawImage(decoded.source, 0, 0, width, height);

      let targetBlob: Blob | null = null;
      let targetMime: 'image/webp' | 'image/jpeg' = 'image/webp';

      for (const quality of WEBP_QUALITIES) {
        const candidate = await canvasToBlob(canvas, 'image/webp', quality);
        if (!candidate || candidate.type !== 'image/webp') {
          targetBlob = null;
          break;
        }
        targetBlob = candidate;
        if (candidate.size <= MAX_UPLOAD_BYTES) break;
      }

      if (!targetBlob) {
        targetMime = 'image/jpeg';
        for (const quality of JPEG_FALLBACK_QUALITIES) {
          const candidate = await canvasToBlob(canvas, 'image/jpeg', quality);
          if (!candidate) continue;
          targetBlob = candidate;
          if (candidate.size <= MAX_UPLOAD_BYTES) break;
        }
      }

      if (!targetBlob) {
        if (file.size > MAX_UPLOAD_BYTES) {
          throw new Error('La imagen optimizada supera el límite de 5 MB. Prueba con una foto más liviana.');
        }
        return keepOriginal(
          normalizedOriginal,
          decoded.width,
          decoded.height,
          'Se conservó el original: el navegador no pudo comprimir la imagen.',
        );
      }

      if (!resized && targetBlob.size >= file.size && file.size <= MAX_UPLOAD_BYTES) {
        return keepOriginal(
          normalizedOriginal,
          decoded.width,
          decoded.height,
          targetMime === 'image/webp'
            ? 'Se conservó el original: ya estaba optimizado.'
            : 'Se conservó el original sin cambios de tamaño.',
        );
      }

      if (targetBlob.size > MAX_UPLOAD_BYTES) {
        throw new Error('La imagen optimizada supera el límite de 5 MB. Prueba con una foto más liviana.');
      }

      const nextName = replaceImageExtension(
        file.name,
        targetMime === 'image/webp' ? 'webp' : 'jpg',
      );
      const optimizedFile = new File([targetBlob], nextName, {
        type: targetMime,
        lastModified: Date.now(),
      });

      return {
        file: optimizedFile,
        originalBytes: file.size,
        finalBytes: optimizedFile.size,
        width,
        height,
        originalWidth: decoded.width,
        originalHeight: decoded.height,
        savedPercent: Math.max(0, Math.round((1 - optimizedFile.size / file.size) * 100)),
        optimized: true,
        note: targetMime === 'image/jpeg' ? 'Guardada como JPEG optimizado.' : undefined,
      };
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } finally {
    decoded.release();
  }
}
