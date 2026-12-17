import { PAYMENT_METHODS, STORE_CONFIG, type PaymentMethodId } from '../config/store';
import type { CartItem } from '../types/product';
import { formatPrice } from './formatPrice';

export interface TicketPayload {
  orderCode: string;
  customerName: string;
  paymentMethod: PaymentMethodId;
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
  const footerHeight = 192;
  const height = headerHeight + Math.max(1, payload.items.length) * rowHeight + footerHeight;

  const total = getCartTotal(payload.items);
  const paymentLabel =
    PAYMENT_METHODS.find((m) => m.id === payload.paymentMethod)?.label ?? payload.paymentMethod;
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
        ? `<circle cx="38" cy="${y + 37}" r="5.5" fill="${escapeXml(item.selectedColor.hex)}" stroke="#C8D2D0" stroke-width="1" />`
        : '';
      const variantTextX = item.selectedColor ? 50 : 32;

      return `
        <g>
          <text x="32" y="${y + 20}" fill="#0F2A2E" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${item.quantity}x ${escapeXml(truncateText(item.name, 42))}
          </text>
          <text x="${width - 32}" y="${y + 20}" text-anchor="end" fill="#0F2A2E" font-size="14" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(formatPrice(subtotal))}
          </text>
          ${swatchSvg}
          <text x="${variantTextX}" y="${y + 41}" fill="#45595C" font-size="12" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
            ${escapeXml(truncateText(variantLine || `${item.unit} · ${formatPrice(item.unitPrice)} c/u`, 54))}
          </text>
          <line x1="32" y1="${y + rowHeight - 2}" x2="${width - 32}" y2="${y + rowHeight - 2}" stroke="#D6DEDC" stroke-dasharray="4 4" />
        </g>
      `;
    })
    .join('');

  const summaryY = headerHeight + Math.max(1, payload.items.length) * rowHeight + 16;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Ticket de pedido ${escapeXml(payload.orderCode)} de Copias Gela">
  <rect width="${width}" height="${height}" rx="18" fill="#FFFDFB" stroke="#D6DEDC" stroke-width="2" />
  <rect x="0" y="0" width="${width}" height="104" rx="18" fill="#0F2A2E" />
  <rect x="0" y="84" width="${width}" height="20" fill="#0F2A2E" />

  <text x="32" y="45" fill="#FFFFFF" font-size="24" font-weight="700" font-family="Bricolage Grotesque, Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(STORE_CONFIG.name.toUpperCase())}
  </text>
  <text x="32" y="69" fill="#FFD35B" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    TICKET DE PEDIDO · ${escapeXml(payload.orderCode)}
  </text>
  <text x="${width - 32}" y="46" text-anchor="end" fill="#FFFFFF" font-size="12" font-weight="600" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(formattedDate)}
  </text>
  <text x="${width - 32}" y="69" text-anchor="end" fill="#D6E2E3" font-size="12" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Cliente: ${escapeXml(truncateText(payload.customerName.trim() || 'Por confirmar', 22))}
  </text>

  <text x="32" y="130" fill="#45595C" font-size="11.5" font-weight="700" letter-spacing="0.8" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    DETALLE DEL PEDIDO
  </text>
  <text x="${width - 32}" y="130" text-anchor="end" fill="#45595C" font-size="11.5" font-weight="700" letter-spacing="0.8" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    SUBTOTAL
  </text>
  <line x1="32" y1="140" x2="${width - 32}" y2="140" stroke="#A82032" stroke-width="2" />

  ${rowsSvg}

  <rect x="32" y="${summaryY}" width="${width - 64}" height="48" rx="12" fill="#FAE8EA" stroke="#EBC4C9" stroke-width="1" />
  <text x="48" y="${summaryY + 30}" fill="#7D1422" font-size="14.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    TOTAL A PAGAR (${escapeXml(paymentLabel.toUpperCase())})
  </text>
  <text x="${width - 48}" y="${summaryY + 31}" text-anchor="end" fill="#7D1422" font-size="19" font-weight="800" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(formatPrice(total))}
  </text>

  <text x="32" y="${summaryY + 74}" fill="#0F2A2E" font-size="12.5" font-weight="700" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Recojo en tienda:
  </text>
  <text x="32" y="${summaryY + 93}" fill="#45595C" font-size="12.5" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    ${escapeXml(STORE_CONFIG.pickupAddress)}
  </text>
  <text x="32" y="${summaryY + 116}" fill="#45595C" font-size="11.5" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">
    Medios de pago aceptados: Efectivo, Yape o Plin.
  </text>
  ${
    payload.notes.trim()
      ? `<text x="32" y="${summaryY + 139}" fill="#891827" font-size="11.5" font-weight="600" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif">Nota: ${escapeXml(truncateText(payload.notes.trim(), 62))}</text>`
      : ''
  }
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

export async function downloadTicketAsPng(svgMarkup: string, filename: string): Promise<void> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('No se pudo renderizar el ticket.'));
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

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function buildWhatsAppOrderUrl(payload: TicketPayload): string {
  const total = getCartTotal(payload.items);
  const paymentLabel =
    PAYMENT_METHODS.find((m) => m.id === payload.paymentMethod)?.label ?? payload.paymentMethod;

  const lines = [
    `Hola *${STORE_CONFIG.name}*, quiero realizar el siguiente pedido:`,
    `*Ticket:* ${payload.orderCode}`,
    payload.customerName.trim() ? `*Cliente:* ${payload.customerName.trim()}` : '',
    '',
    '*Productos:*',
    ...payload.items.map((item) => {
      const variant = formatItemVariantSummary(item);
      const variantText = variant ? ` (${variant})` : '';
      return `- ${item.quantity}x ${item.name}${variantText} — ${formatPrice(item.unitPrice * item.quantity)}`;
    }),
    '',
    `*Total estimado:* ${formatPrice(total)}`,
    `*Medio de pago:* ${paymentLabel}`,
    `*Recojo en tienda:* ${STORE_CONFIG.pickupAddress}`,
    payload.notes.trim() ? `*Nota:* ${payload.notes.trim()}` : '',
    '',
    '_(Adjunto la imagen de mi ticket generado en la web para confirmar disponibilidad)_',
  ].filter(Boolean);

  const phone = STORE_CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
