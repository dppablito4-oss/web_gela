export type PaymentMethodId = 'efectivo' | 'yape' | 'plin';

export interface PaymentMethodOption {
  id: PaymentMethodId;
  label: string;
  hint: string;
}

const whatsappNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? '').trim();

export const STORE_CONFIG = {
  name: 'Copias Gela',
  tagline: 'Librería y centro de fotocopiado',
  pickupAddress: 'Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112',
  pickupNote: 'Recojo exclusivo en tienda (frente a la UNHEVAL).',
  paymentRestrictionNote:
    'Medios de pago aceptados: Efectivo, Yape o Plin.',
};

export function getWhatsAppUrl(message: string): string | undefined {
  if (!/^[1-9]\d{6,14}$/.test(whatsappNumber)) return undefined;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'yape',
    label: 'Yape',
    hint: 'Pago rápido con QR o número al confirmar o recoger.',
  },
  {
    id: 'plin',
    label: 'Plin',
    hint: 'Pago inmediato desde tu app bancaria compatible con Plin.',
  },
  {
    id: 'efectivo',
    label: 'Efectivo',
    hint: 'Pagas en mostrador al recoger tu pedido en tienda.',
  },
];
