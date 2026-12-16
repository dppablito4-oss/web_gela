import type { Category } from '../types/product';

export const CATEGORIES: Category[] = [
  {
    id: 'cuadernos',
    label: 'Cuadernos',
    shortLabel: 'Cuadernos',
    description: 'Formatos A4 y A5, cuadriculados, rayados, espiralados y libretas.',
  },
  {
    id: 'escritura',
    label: 'Escritura y marcado',
    shortLabel: 'Escritura',
    description: 'Lapiceros de tinta seca y líquida, plumones de pizarra, indelebles y resaltadores.',
  },
  {
    id: 'arte',
    label: 'Arte y pintura',
    shortLabel: 'Arte y pintura',
    description: 'Pinturas APU, témperas, crayones, pinceles, colores y manualidades.',
  },
  {
    id: 'papeleria',
    label: 'Papelería',
    shortLabel: 'Papelería',
    description: 'Papel bond A4, A3 y oficio, cartulinas estándar y de hilo, papel de regalo.',
  },
  {
    id: 'escolares',
    label: 'Útiles escolares',
    shortLabel: 'Escolares',
    description: 'Tijeras, gomas, reglas, juego de escuadras, borradores, tajadores y folders.',
  },
  {
    id: 'oficina',
    label: 'Artículos de oficina',
    shortLabel: 'Oficina',
    description: 'Archivadores, notas adhesivas, grapadoras, clips, sobres y organización.',
  },
];

export const CATEGORY_MAP: Record<Category['id'], Category> = CATEGORIES.reduce(
  (acc, category) => {
    acc[category.id] = category;
    return acc;
  },
  {} as Record<Category['id'], Category>,
);
