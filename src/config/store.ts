const DEFAULT_WHATSAPP_NUMBER = '51918165428';
const envWhatsAppNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
const whatsappNumber = envWhatsAppNumber || DEFAULT_WHATSAPP_NUMBER;

export const STORE_CONFIG = {
  name: 'Copias Gela',
  tagline: 'Librería y centro de fotocopiado',
  pickupAddress: 'Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112',
  pickupNote: 'Recojo exclusivo en tienda (frente a la UNHEVAL).',
};

export function getWhatsAppUrl(message: string): string | undefined {
  if (!/^[1-9]\d{6,14}$/.test(whatsappNumber)) return undefined;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
