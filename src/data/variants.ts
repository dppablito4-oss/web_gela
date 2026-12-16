import type { ColorVariant, OptionVariant } from '../types/product';

/**
 * Paleta base de colores primarios, secundarios y puntuales para productos de librería.
 * Desde el Panel Admin CMS se pueden añadir más colores manualmente.
 */
export const DEFAULT_COLOR_PALETTE: ColorVariant[] = [
  { id: 'rojo', name: 'Rojo', hex: '#D63638' },
  { id: 'azul', name: 'Azul', hex: '#1D63B8' },
  { id: 'amarillo', name: 'Amarillo', hex: '#EAB308' },
  { id: 'verde', name: 'Verde', hex: '#1E824C' },
  { id: 'naranja', name: 'Naranja', hex: '#EA6A1F' },
  { id: 'violeta', name: 'Violeta', hex: '#7C3AED' },
  { id: 'negro', name: 'Negro', hex: '#1C1F1D' },
  { id: 'blanco', name: 'Blanco', hex: '#F6F4EF' },
  { id: 'celeste', name: 'Celeste', hex: '#38BDF8' },
  { id: 'rosado', name: 'Rosado', hex: '#EC4899' },
];

export const BASIC_INK_COLORS: ColorVariant[] = DEFAULT_COLOR_PALETTE.filter((c) =>
  ['azul', 'negro', 'rojo', 'verde'].includes(c.id),
);

export const ART_COLORS: ColorVariant[] = DEFAULT_COLOR_PALETTE;

export const PAPER_BRAND_OPTIONS: OptionVariant[] = [
  { id: 'report', label: 'Report' },
  { id: 'milenium', label: 'Milenium' },
];
