/** Utilidades compartidas de validación y saneamiento para el panel CMS. */

export function createSafeId(prefix?: string): string {
  const cryptoApi = globalThis.crypto;
  let uuid = '';
  if (typeof cryptoApi?.randomUUID === 'function') {
    uuid = cryptoApi.randomUUID();
  } else if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  } else {
    uuid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  return prefix ? `${prefix}-${uuid}` : uuid;
}

export function toVariantSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Valida URLs/rutas de imagen permitidas para fichas de producto:
 * vacío, rutas relativas seguras (`images/...` o `/images/...`) o URLs `http:` / `https:`.
 */
export function isSafeProductImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return false;

  if (!trimmed.includes(':') && !trimmed.startsWith('//')) {
    const segments = trimmed.split('/');
    return !segments.some((segment) => segment === '..');
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
