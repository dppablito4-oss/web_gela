import { describe, expect, it } from 'vitest';
import type { CartItem } from '../../types/product';
import {
  buildWhatsAppOrderUrl,
  createOrderCode,
  formatItemVariantSummary,
  formatWhatsAppOrderMessage,
  generateOrderTicketSvg,
  getCartTotal,
  isWhatsAppUrlTooLong,
  type TicketPayload,
} from '../ticketSvg';

const SAMPLE_ITEMS: CartItem[] = [
  {
    key: 'cuaderno-a4__std__azul',
    productId: 'cuaderno-a4',
    name: 'Cuaderno <A4> & "Especial"',
    categoryLabel: 'Cuadernos',
    unitPrice: 7.5,
    unit: 'Unidad',
    quantity: 2,
    selectedOption: 'Cuadriculado',
    selectedColor: { id: 'azul', name: 'Azul', hex: '#1d4ed8' },
  },
  {
    key: 'lapicero',
    productId: 'lapicero',
    name: 'Lapicero *Pilot* _G2_',
    categoryLabel: 'Escritura',
    unitPrice: 4.0,
    unit: 'Unidad',
    quantity: 1,
    customMeta: 'Tinta azul',
  },
];

const SAMPLE_PAYLOAD: TicketPayload = {
  orderCode: 'CG-261217-ABCD',
  customerName: 'Ana\n<script>alert(1)</script>',
  notes: 'Recoger *hoy*\x00 a las 5pm',
  items: SAMPLE_ITEMS,
  createdAt: new Date('2026-12-17T10:30:00-05:00'),
};

describe('ticketSvg y pedidos', () => {
  it('genera códigos de pedido con el formato CG-YYMMDD-XXXX', () => {
    const code = createOrderCode();
    expect(code).toMatch(/^CG-\d{6}-[A-Z2-9]{4}$/);
  });

  it('calcula el total del carrito acotando cantidades entre 1 y 99', () => {
    expect(getCartTotal(SAMPLE_ITEMS)).toBe(19.0);
    expect(
      getCartTotal([
        {
          ...SAMPLE_ITEMS[1],
          unitPrice: 3,
          quantity: 150,
        },
      ]),
    ).toBe(297);
  });

  it('resume variantes seleccionadas con color y meta personalizada', () => {
    expect(formatItemVariantSummary(SAMPLE_ITEMS[0])).toBe('Cuadriculado · Color: Azul');
    expect(formatItemVariantSummary(SAMPLE_ITEMS[1])).toBe('Tinta azul');
  });

  it('escapa caracteres XML y controla caracteres de control al generar el ticket SVG', () => {
    const svg = generateOrderTicketSvg(SAMPLE_PAYLOAD);
    expect(svg.startsWith('<svg ')).toBe(true);
    expect(svg).toContain('CG-261217-ABCD');
    expect(svg).toContain('S/ 19.00');
    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;script&gt;');
  });

  it('formatea el mensaje y construye URL válida de WhatsApp sin inyección de markdown', () => {
    const msg = formatWhatsAppOrderMessage(SAMPLE_PAYLOAD);
    expect(msg).toContain('COPIAS GELA');
    expect(msg).toContain('S/ 19.00');
    expect(msg).not.toContain('\x00');
    expect(msg).toContain('Lapicero Pilot G2');

    const url = buildWhatsAppOrderUrl(SAMPLE_PAYLOAD);
    expect(url).toBeDefined();
    expect(url?.startsWith('https://wa.me/')).toBe(true);
    expect(isWhatsAppUrlTooLong(url)).toBe(false);
    expect(isWhatsAppUrlTooLong(`https://wa.me/51999?text=${'a'.repeat(3600)}`)).toBe(true);
  });
});
