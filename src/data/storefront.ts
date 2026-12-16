import type { CategoryId } from '../types/product';

export const STOREFRONT = {
  name: 'Librería de Huánuco',
  city: 'Huánuco, Perú',
};

export const CATEGORY_FEATURES: { category: CategoryId; title: string; image: string }[] = [
  { category: 'cuadernos', title: 'Cuadernos y libretas', image: 'cuaderno-espiral-a4.webp' },
  { category: 'arte', title: 'Materiales para crear', image: 'colores-12-tonos.webp' },
  { category: 'escolares', title: 'Útiles para el colegio', image: 'mochila-escolar.webp' },
];
