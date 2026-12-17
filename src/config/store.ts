const DEFAULT_WHATSAPP_NUMBER = '51918165428';
const envWhatsAppNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
const whatsappNumber = envWhatsAppNumber || DEFAULT_WHATSAPP_NUMBER;

export const STORE_CONFIG = {
  name: 'Copias Gela',
  tagline: 'Librería y centro de fotocopiado',
  pickupAddress: 'Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112',
  pickupNote: 'Recojo exclusivo en tienda (frente a la UNHEVAL).',
  mapsUrl:
    "https://www.google.com/maps/place/9%C2%B056'56.6%22S+76%C2%B015'05.0%22W/@-9.9491886,-76.2514702,1918a,60y,21.33h,78.8t/data=!3m7!1e1!3m5!1sV2y4LKDYS9Ae3vsvLu6PMA!2e0!6shttps:%2F%2Fstreetviewpixels-pa.clients6.google.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D11.202253620507193%26panoid%3DV2y4LKDYS9Ae3vsvLu6PMA%26yaw%3D21.328842574568274!7i16384!8i8192!4m4!3m3!8m2!3d-9.949054!4d-76.251392?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D",
  hours: [
    { days: 'Lunes a viernes', time: '7:00 a. m. – 8:00 p. m.' },
    { days: 'Sábados', time: '9:00 a. m. – 2:00 p. m.' },
    { days: 'Domingos', time: 'Cerrado' },
  ],
  hoursSummary: 'Lun–Vie 7:00 a. m. – 8:00 p. m. · Sáb 9:00 a. m. – 2:00 p. m. · Dom cerrado',
};

export function getWhatsAppUrl(message: string): string | undefined {
  if (!/^[1-9]\d{6,14}$/.test(whatsappNumber)) return undefined;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}
