import type { Product } from '../types/product';

type DemoEntry = Pick<Product, 'id' | 'name' | 'category' | 'price' | 'unit' | 'description'
  | 'specs' | 'tags' | 'imageAlt' | 'featured' | 'previousPrice'>;

const entries: DemoEntry[] = [
  {
    id: 'cuaderno-espiral-a4', name: 'Cuaderno espiral A4', category: 'cuadernos', price: 12.90,
    previousPrice: 15.90, featured: true, unit: 'Unidad',
    description: 'Cuaderno cuadriculado con tapa firme para tomar apuntes en clase o en el trabajo.',
    imageAlt: 'Cuaderno naranja de espiral',
    specs: [{ label: 'Formato', value: 'A4' }, { label: 'Contenido', value: '100 hojas' }],
    tags: ['cuadriculado', 'apuntes'],
  },
  {
    id: 'lapices-grafito-hb', name: 'Lápices de grafito HB', category: 'escritura', price: 6.50,
    featured: true, unit: 'Paquete x 6',
    description: 'Lápices de madera con mina HB para escribir, dibujar y hacer bocetos.',
    imageAlt: 'Lápices de madera sobre una superficie azul',
    specs: [{ label: 'Dureza', value: 'HB' }, { label: 'Contenido', value: '6 lápices' }],
    tags: ['lápiz', 'grafito', 'dibujo'],
  },
  {
    id: 'colores-12-tonos', name: 'Colores de madera x 12', category: 'arte', price: 18.90,
    featured: true, unit: 'Caja x 12',
    description: 'Doce lápices de colores para ilustrar, colorear y hacer trabajos escolares.',
    imageAlt: 'Estuche de lápices de colores',
    specs: [{ label: 'Contenido', value: '12 colores' }, { label: 'Material', value: 'Madera' }],
    tags: ['pintura', 'lápices', 'dibujo'],
  },
  {
    id: 'mochila-escolar', name: 'Mochila escolar azul petróleo', category: 'escolares', price: 64.90,
    featured: true, unit: 'Unidad',
    description: 'Mochila escolar con compartimento principal, bolsillo frontal y tirantes ajustables.',
    imageAlt: 'Mochila azul petróleo con bolsillo frontal',
    specs: [{ label: 'Capacidad', value: '18 litros' }, { label: 'Material', value: 'Poliéster' }],
    tags: ['mochilas', 'colegio', 'morral'],
  },
  {
    id: 'papel-bond-a4', name: 'Papel bond A4', category: 'papeleria', price: 24.90, unit: 'Resma',
    description: 'Papel blanco de uso diario para imprimir, fotocopiar y preparar trabajos.',
    imageAlt: 'Pila de hojas blancas de papel',
    specs: [{ label: 'Gramaje', value: '75 g/m²' }, { label: 'Contenido', value: '500 hojas' }],
    tags: ['impresión', 'resma', 'hojas'],
  },
  {
    id: 'carpetas-documentos', name: 'Carpetas para documentos', category: 'oficina', price: 10.90, unit: 'Juego x 2',
    description: 'Dos carpetas ligeras para clasificar documentos, fichas y hojas sueltas.',
    imageAlt: 'Dos carpetas de documentos en naranja y azul petróleo',
    specs: [{ label: 'Formato', value: 'A4' }, { label: 'Contenido', value: '2 carpetas' }],
    tags: ['folder', 'archivo', 'organización'],
  },
  {
    id: 'regla-metal-30', name: 'Regla metálica de 30 cm', category: 'escolares', price: 7.90, unit: 'Unidad',
    description: 'Regla recta de metal con escala en centímetros y milímetros.',
    imageAlt: 'Regla metálica sobre fondo azul claro',
    specs: [{ label: 'Longitud', value: '30 cm' }, { label: 'Material', value: 'Metal' }],
    tags: ['reglas', 'medición', 'geometría'],
  },
  {
    id: 'grapadora-escritorio', name: 'Grapadora de escritorio', category: 'oficina', price: 22.90, unit: 'Unidad',
    description: 'Grapadora compacta para ordenar apuntes, documentos y tareas.',
    imageAlt: 'Grapadora oscura de escritorio',
    specs: [{ label: 'Grapas compatibles', value: '24/6' }, { label: 'Capacidad', value: 'Hasta 20 hojas' }],
    tags: ['engrapador', 'grapas'],
  },
  {
    id: 'libreta-a5', name: 'Libreta cosida A5', category: 'cuadernos', price: 9.90, unit: 'Unidad',
    description: 'Libreta de tapa blanda con papel crema para listas y notas diarias.',
    imageAlt: 'Libreta verde con hojas crema',
    specs: [{ label: 'Formato', value: 'A5' }, { label: 'Contenido', value: '60 hojas' }],
    tags: ['agenda', 'cuaderno', 'notas'],
  },
  {
    id: 'lapiceros-azules', name: 'Lapiceros azules x 3', category: 'escritura', price: 5.90, unit: 'Juego x 3',
    description: 'Tres lapiceros de tinta azul para el colegio, casa o trabajo.',
    imageAlt: 'Tres lapiceros azules alineados',
    specs: [{ label: 'Punta', value: '1 mm' }, { label: 'Contenido', value: '3 lapiceros' }],
    tags: ['bolígrafo', 'tinta', 'lapicero'],
  },
  {
    id: 'notas-adhesivas', name: 'Notas adhesivas surtidas', category: 'papeleria', price: 11.90, unit: 'Juego x 5',
    description: 'Notas removibles en tonos pastel para marcar páginas y dejar recordatorios.',
    imageAlt: 'Notas adhesivas de varios tonos pastel',
    specs: [{ label: 'Formato', value: '76 × 76 mm' }, { label: 'Contenido', value: '5 blocs' }],
    tags: ['papel', 'recordatorios', 'etiquetas'],
  },
  {
    id: 'juego-geometria', name: 'Juego de geometría', category: 'escolares', price: 13.50, unit: 'Juego x 3',
    description: 'Conjunto de regla, escuadra y transportador para dibujo y geometría escolar.',
    imageAlt: 'Regla, escuadra y transportador para geometría',
    specs: [{ label: 'Contenido', value: '3 piezas' }],
    tags: ['regla', 'escuadras', 'colegio'],
  },
];

export const DEMO_PRODUCTS: Product[] = entries.map((entry) => ({
  ...entry,
  brand: '',
  shortDescription: entry.description,
  image: `${import.meta.env.BASE_URL}images/${entry.id}.webp`,
  inStock: true,
}));
