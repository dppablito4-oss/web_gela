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

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1)}…`;
}

export function createOrderCode(): string {
  const now = new Date();
  const suffix = String(now.getTime()).slice(-4);
  return `CG-${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${suffix}`;
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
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
      const subtotal = item.unitPrice * item.quantity;
      const variantLine = formatItemVariantSummary(item);
      const swatchSvg = item.selectedColor
        ? `<circle cx="38" cy="${y + 37}" r="5.5" fill="${escapeXml(item.selectedColor.hex)}" stroke="#E4E4E7" stroke-width="1" />`
        : '';
      const variantTextX = item.selectedColor ? 50 : 32;

      return `
        <g>
          <text x="32" y="${y + 20}" fill="#18181B" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${item.quantity}x ${escapeXml(truncateText(item.name, 42))}
          </text>
          <text x="${width - 32}" y="${y + 20}" text-anchor="end" fill="#18181B" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(formatPrice(subtotal))}
          </text>
          ${swatchSvg}
          <text x="${variantTextX}" y="${y + 41}" fill="#52525B" font-size="12" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(truncateText(variantLine || `${item.unit} · ${formatPrice(item.unitPrice)} c/u`, 54))}
          </text>
          <line x1="32" y1="${y + rowHeight - 2}" x2="${width - 32}" y2="${y + rowHeight - 2}" stroke="#E4E4E7" stroke-dasharray="4 4" />
        </g>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Boleta de pedido ${escapeXml(payload.orderCode)} de Copias Gela">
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
    Cliente: ${escapeXml(truncateText(payload.customerName.trim() || 'Por confirmar', 22))}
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
    ${escapeXml(STORE_CONFIG.pickupAddress)}
  </text>
  ${
    hasNotes
      ? `<text x="32" y="${summaryY + 118}" fill="#9F1239" font-size="11.5" font-weight="600" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">Nota: ${escapeXml(truncateText(payload.notes.trim(), 62))}</text>`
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
  URL.revokeObjectURL(url);
}

export async function renderTicketSvgToPngBlob(svgMarkup: string): Promise<Blob> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('No se pudo renderizar la boleta.'));
      img.src = url;
    });

    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas no disponible.');

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0);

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
    URL.revokeObjectURL(pngUrl);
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
    const variant = formatItemVariantSummary(item) || item.unit;
    const itemTotal = formatPrice(item.unitPrice * item.quantity);
    return [
      `${index + 1}. *${item.quantity}x ${item.name}*`,
      `   _${variant}_`,
      `   ${formatPrice(item.unitPrice)} c/u  →  *${itemTotal}*`,
    ].join('\n');
  });

  const lines: string[] = [
    `*${STORE_CONFIG.name.toUpperCase()}*`,
    `_Boleta de pedido_ · \`${payload.orderCode}\``,
    `Fecha: ${formattedDate}`,
  ];

  if (payload.customerName.trim()) {
    lines.push(`*Cliente:* ${payload.customerName.trim()}`);
  }

  lines.push(
    divider,
    '*DETALLE DEL PEDIDO*',
    ...itemBlocks,
    divider,
    `*TOTAL ESTIMADO:* *${formatPrice(total)}*`,
  );

  if (payload.notes.trim()) {
    lines.push(`*Nota:* ${payload.notes.trim()}`);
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
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);

  try {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}
