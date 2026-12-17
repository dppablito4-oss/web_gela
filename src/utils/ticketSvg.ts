import { getWhatsAppUrl, STORE_CONFIG } from '../config/store';
import type { CartItem } from '../types/product';
import { formatPrice } from './formatPrice';

export interface TicketPayload {
  orderCode: string;
  customerName: string;
  notes: string;
  items: CartItem[];
  createdAt: Date;
}

const ORDER_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const WHATSAPP_URL_WARN_LENGTH = 3500;

function stripControlChars(value: string): string {
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/g, '');
}

function escapeXml(value: string): string {
  return stripControlChars(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncateText(value: string, maxLength: number): string {
  if (maxLength <= 0) return '';
  const chars = Array.from(stripControlChars(value));
  if (chars.length <= maxLength) return chars.join('');
  if (maxLength === 1) return '…';
  return `${chars.slice(0, maxLength - 1).join('')}…`;
}

function sanitizeHexColor(hex?: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(hex ?? '') ? hex! : '#71717a';
}

function clampQuantity(quantity: number): number {
  const num = Number(quantity);
  if (!Number.isFinite(num)) return 1;
  return Math.max(1, Math.min(99, Math.round(num)));
}

function sanitizeWhatsAppText(value: string): string {
  return stripControlChars(value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[*_~`]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function createOrderCode(): string {
  const now = new Date();
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      suffix += ORDER_CODE_ALPHABET[byte % ORDER_CODE_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 4; i += 1) {
      suffix += ORDER_CODE_ALPHABET[Math.floor(Math.random() * ORDER_CODE_ALPHABET.length)];
    }
  }
  return `CG-${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${suffix}`;
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * clampQuantity(item.quantity), 0);
}

export function formatItemVariantSummary(item: CartItem): string {
  const parts: string[] = [];
  if (item.selectedOption) parts.push(item.selectedOption);
  if (item.selectedColor) parts.push(`Color: ${item.selectedColor.name}`);
  if (item.customMeta) parts.push(item.customMeta);
  return parts.join(' · ');
}

export function generateOrderTicketSvg(payload: TicketPayload): string {
  const width = 560;
  const headerHeight = 148;
  const rowHeight = 56;
  const hasNotes = Boolean(payload.notes.trim());
  const summaryY = headerHeight + Math.max(1, payload.items.length) * rowHeight + 16;
  const height = hasNotes ? summaryY + 162 : summaryY + 140;

  const total = getCartTotal(payload.items);
  const formattedDate = payload.createdAt.toLocaleString('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rowsSvg = payload.items
    .map((item, index) => {
      const y = headerHeight + index * rowHeight;
      const qty = clampQuantity(item.quantity);
      const subtotal = item.unitPrice * qty;
      const variantLine = formatItemVariantSummary(item);
      const safeHex = item.selectedColor ? sanitizeHexColor(item.selectedColor.hex) : '';
      const swatchSvg = item.selectedColor
        ? `<circle cx="38" cy="${y + 37}" r="5.5" fill="${safeHex}" stroke="#E4E4E7" stroke-width="1" />`
        : '';
      const variantTextX = item.selectedColor ? 50 : 32;
      const variantMaxChars = item.selectedColor ? 46 : 52;

      return `
        <g>
          <text x="32" y="${y + 20}" clip-path="url(#ticket-name-clip)" fill="#18181B" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${qty}x ${escapeXml(truncateText(item.name, 36))}
          </text>
          <text x="${width - 32}" y="${y + 20}" text-anchor="end" fill="#18181B" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(formatPrice(subtotal))}
          </text>
          ${swatchSvg}
          <text x="${variantTextX}" y="${y + 41}" clip-path="url(#ticket-variant-clip)" fill="#52525B" font-size="12" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(truncateText(variantLine || `${item.unit} · ${formatPrice(item.unitPrice)} c/u`, variantMaxChars))}
          </text>
          <line x1="32" y1="${y + rowHeight - 2}" x2="${width - 32}" y2="${y + rowHeight - 2}" stroke="#E4E4E7" stroke-dasharray="4 4" />
        </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Boleta de pedido ${escapeXml(payload.orderCode)} de ${escapeXml(STORE_CONFIG.name)}">
  <defs>
    <clipPath id="ticket-name-clip">
      <rect x="32" y="0" width="380" height="${height}" />
    </clipPath>
    <clipPath id="ticket-variant-clip">
      <rect x="32" y="0" width="496" height="${height}" />
    </clipPath>
  </defs>
  <rect width="${width}" height="${height}" rx="18" fill="#FFFDFB" stroke="#E4E4E7" stroke-width="2" />
  <rect x="0" y="0" width="${width}" height="104" rx="18" fill="#141417" />
  <rect x="0" y="84" width="${width}" height="20" fill="#141417" />

  <text x="32" y="45" fill="#FFFFFF" font-size="24" font-weight="700" font-family="Bricolage Grotesque, Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(STORE_CONFIG.name.toUpperCase())}
  </text>
  <text x="32" y="69" fill="#FDA4AF" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    BOLETA DE PEDIDO · ${escapeXml(payload.orderCode)}
  </text>
  <text x="${width - 32}" y="46" text-anchor="end" fill="#FFFFFF" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(formattedDate)}
  </text>
  <text x="${width - 32}" y="69" text-anchor="end" fill="#E4E4E7" font-size="12" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Cliente: ${escapeXml(truncateText(payload.customerName.trim() || 'Por confirmar', 18))}
  </text>

  <text x="32" y="130" fill="#52525B" font-size="11.5" font-weight="700" letter-spacing="0.8" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    DETALLE DEL PEDIDO
  </text>
  <text x="${width - 32}" y="130" text-anchor="end" fill="#52525B" font-size="11.5" font-weight="700" letter-spacing="0.8" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    SUBTOTAL
  </text>
  <line x1="32" y1="140" x2="${width - 32}" y2="140" stroke="#C81E3A" stroke-width="2" />

  ${rowsSvg}

  <rect x="32" y="${summaryY}" width="${width - 64}" height="48" rx="12" fill="#FDF2F4" stroke="#F3C5CE" stroke-width="1" />
  <text x="48" y="${summaryY + 30}" fill="#9F1239" font-size="14.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    TOTAL ESTIMADO
  </text>
  <text x="${width - 48}" y="${summaryY + 31}" text-anchor="end" fill="#9F1239" font-size="19" font-weight="800" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(formatPrice(total))}
  </text>

  <text x="32" y="${summaryY + 74}" fill="#18181B" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Recojo en tienda:
  </text>
  <text x="32" y="${summaryY + 93}" fill="#52525B" font-size="12.5" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(truncateText(STORE_CONFIG.pickupAddress, 58))}
  </text>
  ${
    hasNotes
      ? `<text x="32" y="${summaryY + 118}" fill="#9F1239" font-size="11.5" font-weight="600" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">Nota: ${escapeXml(truncateText(payload.notes.trim(), 56))}</text>`
      : ''
  }
  <text x="32" y="${hasNotes ? summaryY + 142 : summaryY + 120}" fill="#52525B" font-size="11" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Precios referenciales · Confirmar disponibilidad en mostrador.
  </text>
</svg>`;
}

export function downloadSvgFile(svgMarkup: string, filename: string): void {
  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function renderTicketSvgToPngBlob(svgMarkup: string): Promise<Blob> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const canvas = document.createElement('canvas');

  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('No se pudo renderizar la boleta.'));
      img.src = url;
    });

    const baseWidth = img.naturalWidth || img.width || 560;
    const baseHeight = img.naturalHeight || img.height || 300;
    const maxScale = Math.sqrt(8_000_000 / Math.max(1, baseWidth * baseHeight));
    const scale = Math.min(2, Math.max(1, maxScale));

    canvas.width = Math.round(baseWidth * scale);
    canvas.height = Math.round(baseHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas no disponible.');

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, baseWidth, baseHeight);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('No se pudo exportar la boleta en PNG.'));
        }
      }, 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function downloadTicketAsPng(svgMarkup: string, filename: string): Promise<void> {
  const pngBlob = await renderTicketSvgToPngBlob(svgMarkup);
  const pngUrl = URL.createObjectURL(pngBlob);

  try {
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);
  }
}

export function canShareTicketImage(): boolean {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.share !== 'function' ||
    typeof navigator.canShare !== 'function' ||
    typeof File === 'undefined'
  ) {
    return false;
  }

  try {
    const testFile = new File([new Uint8Array([1])], 'boleta.png', { type: 'image/png' });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}

export async function shareTicketAsPng(
  svgMarkup: string,
  payload: TicketPayload,
): Promise<'shared' | 'cancelled'> {
  const pngBlob = await renderTicketSvgToPngBlob(svgMarkup);
  const file = new File([pngBlob], `boleta-${payload.orderCode.toLowerCase()}.png`, {
    type: 'image/png',
  });

  try {
    await navigator.share({
      files: [file],
      title: `Boleta ${payload.orderCode} — ${STORE_CONFIG.name}`,
      text: formatWhatsAppOrderMessage(payload),
    });
    return 'shared';
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return 'cancelled';
    }
    throw error;
  }
}

export function formatWhatsAppOrderMessage(payload: TicketPayload): string {
  const divider = '────────────────────────';
  const formattedDate = payload.createdAt.toLocaleString('es-PE', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
  const total = getCartTotal(payload.items);

  const itemBlocks = payload.items.map((item, index) => {
    const qty = clampQuantity(item.quantity);
    const safeName = sanitizeWhatsAppText(item.name);
    const variant = sanitizeWhatsAppText(formatItemVariantSummary(item) || item.unit);
    const itemTotal = formatPrice(item.unitPrice * qty);
    return [
      `${index + 1}. *${qty}x ${safeName}*`,
      `   _${variant}_`,
      `   ${formatPrice(item.unitPrice)} c/u  →  *${itemTotal}*`,
    ].join('\n');
  });

  const lines: string[] = [
    `*${STORE_CONFIG.name.toUpperCase()}*`,
    `_Boleta de pedido_ · \`\`\`${payload.orderCode}\`\`\``,
    `Fecha: ${formattedDate}`,
  ];

  const cleanCustomer = sanitizeWhatsAppText(payload.customerName);
  if (cleanCustomer) {
    lines.push(`*Cliente:* ${cleanCustomer}`);
  }

  lines.push(
    divider,
    '*DETALLE DEL PEDIDO*',
    ...itemBlocks,
    divider,
    `*TOTAL ESTIMADO:* *${formatPrice(total)}*`,
  );

  const cleanNotes = sanitizeWhatsAppText(payload.notes);
  if (cleanNotes) {
    lines.push(`*Nota:* ${cleanNotes}`);
  }

  lines.push(
    `*Recojo:* ${STORE_CONFIG.pickupAddress}`,
    '',
    '_¿Podrían confirmar disponibilidad y horario de recojo?_',
  );

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(payload: TicketPayload): string | undefined {
  return getWhatsAppUrl(formatWhatsAppOrderMessage(payload));
}

export function isWhatsAppUrlTooLong(url?: string): boolean {
  return Boolean(url && url.length > WHATSAPP_URL_WARN_LENGTH);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback para contextos sin permisos de clipboard API
    }
  }

  if (typeof document === 'undefined') return false;

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  textarea.style.top = '0';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}
