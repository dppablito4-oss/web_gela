/** Compresión de imágenes en el navegador antes de subirlas a Supabase Storage. */

export const MAX_IMAGE_SIDE = 1600;
export const WEBP_QUALITY = 0.8;
/** Peso máximo del archivo original que aceptamos procesar. */
export const MAX_INPUT_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

export interface CompressionResult {
  /** Archivo listo para subir (WebP optimizado o el original si no mejora). */
  file: File;
  originalBytes: number;
  finalBytes: number;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  /** Porcentaje ahorrado (0 si se conservó el original). */
  savedPercent: number;
  /** `true` si se generó un WebP nuevo; `false` si se conservó el original. */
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

export function isAcceptedImageType(type: string): boolean {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type);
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

function webpName(originalName: string): string {
  const base = originalName.replace(/\.[^.]+$/, '');
  const slug = base
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'imagen'}.webp`;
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
 * Redimensiona a un máximo de 1600 px y convierte a WebP (calidad ~0.8).
 * Conserva el original si el navegador no genera WebP o si, sin reescalar, el resultado pesa más.
 */
export async function compressImage(file: File): Promise<CompressionResult> {
  if (!isAcceptedImageType(file.type)) {
    throw new Error('Formato no admitido. Usa una imagen JPG, PNG o WebP.');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error(`La imagen pesa ${formatBytes(file.size)}. El máximo es ${formatBytes(MAX_INPUT_BYTES)}.`);
  }

  const decoded = await decodeImage(file);
  try {
    const { width, height, resized } = fitWithin(decoded.width, decoded.height);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) {
      return keepOriginal(file, decoded.width, decoded.height, 'Se conservó el original: el navegador no pudo procesar la imagen.');
    }
    context.imageSmoothingQuality = 'high';
    context.drawImage(decoded.source, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, 'image/webp', WEBP_QUALITY);
    if (!blob || blob.type !== 'image/webp') {
      return keepOriginal(file, decoded.width, decoded.height, 'Se conservó el original: este navegador no admite WebP.');
    }
    if (!resized && blob.size >= file.size) {
      return keepOriginal(file, decoded.width, decoded.height, 'Se conservó el original: ya estaba optimizado.');
    }

    const optimizedFile = new File([blob], webpName(file.name), {
      type: 'image/webp',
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
    };
  } finally {
    decoded.release();
  }
}
