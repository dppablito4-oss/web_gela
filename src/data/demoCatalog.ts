import type {
  ColorVariant,
  Product,
  ProductGalleryImage,
  ProductReview,
  ProductSizeOption,
} from '../types/product';
import { DEFAULT_COLOR_PALETTE } from './variants';

export const CATALOG_SIZE_FACETS = ['A4', 'A5', 'Oficio', 'Escolar', 'Pack / Set'] as const;
export const CATALOG_COLOR_FACETS: ColorVariant[] = DEFAULT_COLOR_PALETTE;
export const CATALOG_MIN_PRICE = 5;
export const CATALOG_MAX_PRICE = 70;

function pickColors(...ids: string[]): ColorVariant[] {
  return ids
    .map((id) => DEFAULT_COLOR_PALETTE.find((color) => color.id === id))
    .filter((color): color is ColorVariant => Boolean(color));
}

type DemoEntry = Pick<
  Product,
  | 'id'
  | 'name'
  | 'category'
  | 'price'
  | 'unit'
  | 'description'
  | 'specs'
  | 'tags'
  | 'imageAlt'
  | 'featured'
  | 'previousPrice'
  | 'sizeLabel'
  | 'isNew'
> & {
  inStock?: boolean;
  hoverFile: string;
  hoverImageAlt: string;
  thirdFile: string;
  thirdAlt: string;
  sizeOptions: ProductSizeOption[];
  sizeFacets: string[];
  colorVariants: ColorVariant[];
  rating: number;
  reviews: ProductReview[];
};

const BASE = import.meta.env.BASE_URL;

const entries: DemoEntry[] = [
  {
    id: 'cuaderno-espiral-a4',
    name: 'Cuaderno espiral A4',
    category: 'cuadernos',
    price: 12.9,
    previousPrice: 15.9,
    featured: true,
    isNew: true,
    inStock: true,
    unit: 'Unidad',
    description:
      'Cuaderno cuadriculado con tapa firme para tomar apuntes en clase o en el trabajo.',
    imageAlt: 'Cuaderno naranja de espiral sobre fondo neutro',
    hoverFile: 'portada-papeleria.webp',
    hoverImageAlt: 'Cuaderno espiral naranja sobre escritorio junto a útiles y lápices',
    thirdFile: 'contexto-mochila-escolar.webp',
    thirdAlt: 'Cuaderno espiral naranja junto a mochila escolar y lápices de madera',
    colorVariants: pickColors('naranja', 'azul', 'negro', 'rojo'),
    sizeFacets: ['A4', 'A5', 'Escolar'],
    sizeLabel: 'Formato y hojas',
    sizeOptions: [
      { id: 'a4-100', label: 'A4 · 100 hojas', detail: 'Cuadriculado 5 mm', priceDelta: 0 },
      { id: 'a4-150', label: 'A4 · 150 hojas', detail: 'Doble espiral reforzado', priceDelta: 4.0 },
      { id: 'a5-100', label: 'A5 · 100 hojas', detail: 'Formato compacto', priceDelta: -2.0 },
    ],
    rating: 4.8,
    reviews: [
      {
        id: 'rev-cuad-1',
        author: 'Lucía M. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'La tapa rígida resiste bien la mochila y las hojas no traspasan con lapicero.',
        isSample: true,
      },
      {
        id: 'rev-cuad-2',
        author: 'Carlos R. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Buen formato para cursos de cálculo y apuntes en universidad.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Formato', value: 'A4' },
      { label: 'Contenido', value: '100 hojas' },
    ],
    tags: ['cuadriculado', 'apuntes'],
  },
  {
    id: 'lapices-grafito-hb',
    name: 'Lápices de grafito HB',
    category: 'escritura',
    price: 6.5,
    featured: true,
    inStock: true,
    unit: 'Paquete x 6',
    description: 'Lápices de madera con mina HB para escribir, dibujar y hacer bocetos.',
    imageAlt: 'Seis lápices de grafito en madera natural sobre superficie azul',
    hoverFile: 'contexto-geometria-dibujo.webp',
    hoverImageAlt: 'Lápices de grafito HB junto a escuadra y regla metálica sobre cuaderno',
    thirdFile: 'portada-papeleria.webp',
    thirdAlt: 'Lápiz de madera y útiles ordenados sobre escritorio',
    colorVariants: pickColors('amarillo', 'negro'),
    sizeFacets: ['Escolar', 'Pack / Set'],
    sizeLabel: 'Presentación',
    sizeOptions: [
      { id: 'pack-6', label: 'Paquete x 6', detail: 'Dureza HB N.º 2', priceDelta: 0 },
      { id: 'caja-12', label: 'Caja x 12', detail: 'Dureza HB económica', priceDelta: 5.5 },
      { id: 'unidad-2b', label: 'Set dibujo (HB + 2B)', detail: '6 unidades mixtas', priceDelta: 1.5 },
    ],
    rating: 4.7,
    reviews: [
      {
        id: 'rev-lap-1',
        author: 'Valeria T. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Mina pareja que no se quiebra fácil al tajar.',
        isSample: true,
      },
      {
        id: 'rev-lap-2',
        author: 'Diego S. (Ejemplo)',
        rating: 4,
        date: 'Valoración de muestra',
        comment: 'Prácticos para exámenes y trazos limpios.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Dureza', value: 'HB' },
      { label: 'Contenido', value: '6 lápices' },
    ],
    tags: ['lápiz', 'grafito', 'dibujo'],
  },
  {
    id: 'colores-12-tonos',
    name: 'Colores de madera x 12',
    category: 'arte',
    price: 18.9,
    featured: true,
    inStock: true,
    unit: 'Caja x 12',
    description:
      'Doce lápices de colores para ilustrar, colorear y hacer trabajos escolares.',
    imageAlt: 'Estuche de lápices de colores (imagen referencial de muestra)',
    hoverFile: 'portada-papeleria.webp',
    hoverImageAlt: 'Lápices de colores cálidos junto a cuaderno espiral sobre escritorio',
    thirdFile: 'contexto-mochila-escolar.webp',
    thirdAlt: 'Útiles escolares y cuaderno preparados sobre mesa de estudio',
    colorVariants: pickColors('rojo', 'azul', 'amarillo', 'verde', 'naranja', 'violeta'),
    sizeFacets: ['Escolar', 'Pack / Set'],
    sizeLabel: 'Caja',
    sizeOptions: [
      { id: 'caja-12', label: 'Caja x 12', detail: 'Colores largos clásicos', priceDelta: 0 },
      { id: 'caja-24', label: 'Caja x 24', detail: 'Tonos escolares completos', priceDelta: 14.0 },
      { id: 'jumbo-12', label: 'Jumbo x 12', detail: 'Cuerpo grueso ergonómico', priceDelta: 5.0 },
    ],
    rating: 4.9,
    reviews: [
      {
        id: 'rev-col-1',
        author: 'Andrea P. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Pintan suave sobre cartulina y hojas bond sin apretar demasiado.',
        isSample: true,
      },
      {
        id: 'rev-col-2',
        author: 'Mateo L. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Colores firmes ideales para láminas y listas escolares.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Contenido', value: '12 colores' },
      { label: 'Material', value: 'Madera' },
    ],
    tags: ['pintura', 'lápices', 'dibujo'],
  },
  {
    id: 'mochila-escolar',
    name: 'Mochila escolar azul petróleo',
    category: 'escolares',
    price: 64.9,
    featured: true,
    isNew: true,
    inStock: true,
    unit: 'Unidad',
    description:
      'Mochila escolar con compartimento principal, bolsillo frontal y tirantes ajustables.',
    imageAlt: 'Mochila escolar azul petróleo de frente con bolsillo exterior',
    hoverFile: 'contexto-mochila-escolar.webp',
    hoverImageAlt: 'Mochila escolar azul petróleo sobre mesa junto a cuaderno espiral A4 y lápices',
    thirdFile: 'cuaderno-espiral-a4.webp',
    thirdAlt: 'Cuaderno A4 compatible con el compartimento principal de la mochila',
    colorVariants: pickColors('azul', 'negro', 'verde'),
    sizeFacets: ['A4', 'Escolar'],
    sizeLabel: 'Capacidad',
    sizeOptions: [
      { id: '18l', label: '18 L · Estándar', detail: 'Para cuadernos A4 y fólders', priceDelta: 0 },
      { id: '22l', label: '22 L · Universitaria', detail: 'Con funda acolchada para laptop', priceDelta: 15.0 },
      { id: '14l', label: '14 L · Primaria', detail: 'Tamaño compacto ligero', priceDelta: -10.0 },
    ],
    rating: 4.8,
    reviews: [
      {
        id: 'rev-moc-1',
        author: 'Sofía V. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Entra cómodo un archivador A4 y varios cuadernos sin deformarse.',
        isSample: true,
      },
      {
        id: 'rev-moc-2',
        author: 'Jorge A. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Cierres sólidos y buen tamaño para ir a clases.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Capacidad', value: '18 litros' },
      { label: 'Material', value: 'Poliéster' },
    ],
    tags: ['mochilas', 'colegio', 'morral'],
  },
  {
    id: 'papel-bond-a4',
    name: 'Papel bond A4',
    category: 'papeleria',
    price: 24.9,
    inStock: true,
    unit: 'Resma',
    description:
      'Papel blanco de uso diario para imprimir, fotocopiar y preparar trabajos.',
    imageAlt: 'Pila de hojas blancas de papel bond tamaño A4',
    hoverFile: 'contexto-papel-impresion.webp',
    hoverImageAlt: 'Resma de papel bond A4 junto a libreta y lapiceros sobre escritorio claro',
    thirdFile: 'contexto-escritorio-oficina.webp',
    thirdAlt: 'Artículos de oficina y carpetas para organizar hojas A4',
    colorVariants: pickColors('blanco'),
    sizeFacets: ['A4', 'Oficio', 'Pack / Set'],
    sizeLabel: 'Formato y marca',
    sizeOptions: [
      { id: 'a4-75-500', label: 'A4 · 75 g (500 h)', detail: 'Report o Milenium', priceDelta: 0 },
      { id: 'oficio-75-500', label: 'Oficio · 75 g (500 h)', detail: 'Para trámites y expedientes', priceDelta: 3.0 },
      { id: 'a4-80-500', label: 'A4 · 80 g (500 h)', detail: 'Mayor cuerpo para trabajos', priceDelta: 3.5 },
    ],
    rating: 4.9,
    reviews: [
      {
        id: 'rev-bond-1',
        author: 'Patricia G. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Hojas parejas y bien blancas para tesis y separatas.',
        isSample: true,
      },
      {
        id: 'rev-bond-2',
        author: 'Luis C. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Buena textura y sin atascos en fotocopias a doble cara.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Gramaje', value: '75 g/m²' },
      { label: 'Contenido', value: '500 hojas' },
    ],
    tags: ['impresión', 'resma', 'hojas'],
  },
  {
    id: 'carpetas-documentos',
    name: 'Carpetas para documentos',
    category: 'oficina',
    price: 10.9,
    inStock: true,
    unit: 'Juego x 2',
    description:
      'Dos carpetas ligeras para clasificar documentos, fichas y hojas sueltas.',
    imageAlt: 'Dos carpetas de documentos en tonos petróleo y terracota',
    hoverFile: 'contexto-escritorio-oficina.webp',
    hoverImageAlt: 'Carpetas petróleo y terracota sobre mesa junto a grapadora y notas adhesivas',
    thirdFile: 'contexto-papel-impresion.webp',
    thirdAlt: 'Hojas tamaño A4 listas para archivar en carpeta',
    colorVariants: pickColors('azul', 'naranja', 'rojo', 'verde'),
    sizeFacets: ['A4', 'Oficio', 'Pack / Set'],
    sizeLabel: 'Presentación',
    sizeOptions: [
      { id: 'juego-2', label: 'Juego x 2 · A4', detail: 'Tapa semirrígida con pestaña', priceDelta: 0 },
      { id: 'juego-4', label: 'Pack x 4 · A4', detail: 'Colores surtidos', priceDelta: 9.0 },
      { id: 'oficio-2', label: 'Juego x 2 · Oficio', detail: 'Formato extendido', priceDelta: 1.5 },
    ],
    rating: 4.6,
    reviews: [
      {
        id: 'rev-car-1',
        author: 'Elena Q. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Muy útiles para separar prácticas y documentos de trámite.',
        isSample: true,
      },
      {
        id: 'rev-car-2',
        author: 'Renzo H. (Ejemplo)',
        rating: 4,
        date: 'Valoración de muestra',
        comment: 'Cartulina firme y buen corte en las pestañas.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Formato', value: 'A4' },
      { label: 'Contenido', value: '2 carpetas' },
    ],
    tags: ['folder', 'archivo', 'organización'],
  },
  {
    id: 'regla-metal-30',
    name: 'Regla metálica de 30 cm',
    category: 'escolares',
    price: 7.9,
    inStock: true,
    unit: 'Unidad',
    description: 'Regla recta de metal con escala en centímetros y milímetros.',
    imageAlt: 'Regla metálica de 30 centímetros sobre fondo azul claro',
    hoverFile: 'contexto-geometria-dibujo.webp',
    hoverImageAlt: 'Regla metálica junto a escuadra, transportador y lápices sobre cuaderno',
    thirdFile: 'juego-geometria.webp',
    thirdAlt: 'Escuadra, transportador y regla para dibujo técnico',
    colorVariants: pickColors('celeste', 'negro'),
    sizeFacets: ['Escolar'],
    sizeLabel: 'Longitud',
    sizeOptions: [
      { id: '30cm', label: '30 cm · Acero', detail: 'Escala cm / pulgadas', priceDelta: 0 },
      { id: '20cm', label: '20 cm · Compacta', detail: 'Cabe en cartuchera estándar', priceDelta: -2.0 },
      { id: '50cm', label: '50 cm · Taller', detail: 'Ideal para láminas A3 y maquetas', priceDelta: 5.0 },
    ],
    rating: 4.8,
    reviews: [
      {
        id: 'rev-reg-1',
        author: 'Marco D. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Indispensable para cortar con cúter sin dañar el borde.',
        isSample: true,
      },
      {
        id: 'rev-reg-2',
        author: 'Karla N. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Números grabados fáciles de leer.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Longitud', value: '30 cm' },
      { label: 'Material', value: 'Metal' },
    ],
    tags: ['reglas', 'medición', 'geometría'],
  },
  {
    id: 'grapadora-escritorio',
    name: 'Grapadora de escritorio',
    category: 'oficina',
    price: 22.9,
    inStock: true,
    unit: 'Unidad',
    description: 'Grapadora compacta para ordenar apuntes, documentos y tareas.',
    imageAlt: 'Grapadora negra mate de escritorio',
    hoverFile: 'contexto-escritorio-oficina.webp',
    hoverImageAlt: 'Grapadora de escritorio sobre mesa de trabajo junto a carpetas y notas adhesivas',
    thirdFile: 'contexto-papel-impresion.webp',
    thirdAlt: 'Hojas A4 listas para engrapar y organizar',
    colorVariants: pickColors('negro', 'rojo', 'azul'),
    sizeFacets: ['Escolar', 'Pack / Set'],
    sizeLabel: 'Formato y kit',
    sizeOptions: [
      { id: 'solo', label: 'Solo grapadora', detail: 'Compatible 24/6 y 26/6', priceDelta: 0 },
      { id: 'con-grapas', label: 'Grapadora + caja x 1000', detail: 'Incluye grapas 26/6', priceDelta: 4.5 },
      { id: 'mini', label: 'Compacta de cartuchera', detail: 'Hasta 12 hojas', priceDelta: -6.0 },
    ],
    rating: 4.7,
    reviews: [
      {
        id: 'rev-gra-1',
        author: 'Paola F. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Base firme y mecanismo suave para engrapar separatas.',
        isSample: true,
      },
      {
        id: 'rev-gra-2',
        author: 'César B. (Ejemplo)',
        rating: 4,
        date: 'Valoración de muestra',
        comment: 'No traba las grapas 26/6 y ocupa poco espacio en el escritorio.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Grapas compatibles', value: '24/6' },
      { label: 'Capacidad', value: 'Hasta 20 hojas' },
    ],
    tags: ['engrapador', 'grapas'],
  },
  {
    id: 'libreta-a5',
    name: 'Libreta cosida A5',
    category: 'cuadernos',
    price: 9.9,
    isNew: true,
    inStock: true,
    unit: 'Unidad',
    description: 'Libreta de tapa blanda con papel crema para listas y notas diarias.',
    imageAlt: 'Libreta cosida color verde petróleo con hojas crema',
    hoverFile: 'contexto-papel-impresion.webp',
    hoverImageAlt: 'Libreta cosida A5 junto a papel bond y lapiceros sobre escritorio',
    thirdFile: 'portada-papeleria.webp',
    thirdAlt: 'Libretas y útiles de papelería en composición de estudio',
    colorVariants: pickColors('verde', 'negro', 'celeste', 'rosado'),
    sizeFacets: ['A5', 'Escolar'],
    sizeLabel: 'Formato y trazo',
    sizeOptions: [
      { id: 'a5-rayada', label: 'A5 · Rayada (60 h)', detail: 'Papel crema suave', priceDelta: 0 },
      { id: 'a5-cuad', label: 'A5 · Cuadriculada (60 h)', detail: 'Cuadrícula fina 5 mm', priceDelta: 0 },
      { id: 'a5-lisa', label: 'A5 · Hojas lisas (80 h)', detail: 'Ideal para bocetos y notas', priceDelta: 2.0 },
    ],
    rating: 4.8,
    reviews: [
      {
        id: 'rev-lib-1',
        author: 'Daniela O. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Súper liviana para llevar a prácticas y reuniones.',
        isSample: true,
      },
      {
        id: 'rev-lib-2',
        author: 'Hugo M. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'El papel crema descansa la vista al tomar apuntes largos.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Formato', value: 'A5' },
      { label: 'Contenido', value: '60 hojas' },
    ],
    tags: ['agenda', 'cuaderno', 'notas'],
  },
  {
    id: 'lapiceros-azules',
    name: 'Lapiceros azules x 3',
    category: 'escritura',
    price: 5.9,
    inStock: true,
    unit: 'Juego x 3',
    description: 'Tres lapiceros de tinta azul para el colegio, casa o trabajo.',
    imageAlt: 'Tres lapiceros retráctiles de tinta azul alineados',
    hoverFile: 'contexto-papel-impresion.webp',
    hoverImageAlt: 'Lapiceros azules sobre escritorio junto a libreta A5 y hojas bond',
    thirdFile: 'portada-papeleria.webp',
    thirdAlt: 'Escritorio de estudio con bolígrafo y cuaderno de apuntes',
    colorVariants: pickColors('azul', 'negro', 'rojo'),
    sizeFacets: ['Escolar', 'Pack / Set'],
    sizeLabel: 'Punta y pack',
    sizeOptions: [
      { id: 'punta-10-3', label: 'Punta 1.0 mm · Pack x 3', detail: 'Tinta azul clásica', priceDelta: 0 },
      { id: 'punta-07-3', label: 'Punta 0.7 mm · Pack x 3', detail: 'Trazo fino sin manchas', priceDelta: 0.6 },
      { id: 'mixto-6', label: 'Pack x 6 surtido', detail: 'Azul, negro y rojo', priceDelta: 5.0 },
    ],
    rating: 4.7,
    reviews: [
      {
        id: 'rev-bol-1',
        author: 'Fernanda C. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Escriben parejo desde el primer trazo sin dejar grumos.',
        isSample: true,
      },
      {
        id: 'rev-bol-2',
        author: 'Óscar T. (Ejemplo)',
        rating: 4,
        date: 'Valoración de muestra',
        comment: 'Cómodos para llenar formularios y apuntes diarios.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Punta', value: '1 mm' },
      { label: 'Contenido', value: '3 lapiceros' },
    ],
    tags: ['bolígrafo', 'tinta', 'lapicero'],
  },
  {
    id: 'notas-adhesivas',
    name: 'Notas adhesivas surtidas',
    category: 'papeleria',
    price: 11.9,
    inStock: false,
    unit: 'Juego x 5',
    description:
      'Notas removibles en tonos pastel para marcar páginas y dejar recordatorios.',
    imageAlt: 'Cinco blocs de notas adhesivas cuadradas en tonos pastel',
    hoverFile: 'contexto-escritorio-oficina.webp',
    hoverImageAlt: 'Notas adhesivas pastel junto a carpetas y grapadora en escritorio',
    thirdFile: 'libreta-a5.webp',
    thirdAlt: 'Libreta ideal para organizar apuntes con separadores',
    colorVariants: pickColors('amarillo', 'rosado', 'celeste', 'verde'),
    sizeFacets: ['Pack / Set'],
    sizeLabel: 'Formato',
    sizeOptions: [
      { id: '76x76-5', label: '76 × 76 mm · 5 blocs', detail: '100 hojas por bloc', priceDelta: 0 },
      { id: '76x51-6', label: '76 × 51 mm · 6 blocs', detail: 'Formato rectangular', priceDelta: -1.5 },
      { id: 'cubo-400', label: 'Cubo 76 × 76 · 400 h', detail: 'Taco alto de escritorio', priceDelta: 2.0 },
    ],
    rating: 4.8,
    reviews: [
      {
        id: 'rev-not-1',
        author: 'Camila R. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Buen adhesivo para separar temas en compendios y separatas.',
        isSample: true,
      },
      {
        id: 'rev-not-2',
        author: 'Kevin J. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Tonos suaves donde se lee claro lo que escribes.',
        isSample: true,
      },
    ],
    specs: [
      { label: 'Formato', value: '76 × 76 mm' },
      { label: 'Contenido', value: '5 blocs' },
    ],
    tags: ['papel', 'recordatorios', 'etiquetas'],
  },
  {
    id: 'juego-geometria',
    name: 'Juego de geometría',
    category: 'escolares',
    price: 13.5,
    inStock: true,
    unit: 'Juego x 3',
    description:
      'Conjunto de regla, escuadra y transportador para dibujo y geometría escolar.',
    imageAlt: 'Juego de regla de madera, escuadra acrílica y transportador azul',
    hoverFile: 'contexto-geometria-dibujo.webp',
    hoverImageAlt: 'Juego de geometría completo sobre hoja cuadriculada con lápices HB',
    thirdFile: 'regla-metal-30.webp',
    thirdAlt: 'Regla recta graduada de 30 centímetros',
    colorVariants: pickColors('azul', 'celeste', 'blanco'),
    sizeFacets: ['Escolar', 'Pack / Set'],
    sizeLabel: 'Tamaño de regla',
    sizeOptions: [
      { id: 'set-20', label: 'Set escolar · 20 cm', detail: 'Regla, escuadra y transportador', priceDelta: 0 },
      { id: 'set-30', label: 'Set completo · 30 cm', detail: '4 piezas con cartabón', priceDelta: 3.5 },
      { id: 'tecnico-30', label: 'Acrílico técnico', detail: 'Bisel graduado en mm', priceDelta: 5.0 },
    ],
    rating: 4.7,
    reviews: [
      {
        id: 'rev-geo-1',
        author: 'Rodrigo Z. (Ejemplo)',
        rating: 5,
        date: 'Valoración de muestra',
        comment: 'Escalas bien marcadas que no se borran rápido.',
        isSample: true,
      },
      {
        id: 'rev-geo-2',
        author: 'Nadia E. (Ejemplo)',
        rating: 4,
        date: 'Valoración de muestra',
        comment: 'Incluye todo lo que piden en la lista de geometría.',
        isSample: true,
      },
    ],
    specs: [{ label: 'Contenido', value: '3 piezas' }],
    tags: ['regla', 'escuadras', 'colegio'],
  },
];

export const DEMO_PRODUCTS: Product[] = entries.map((entry) => {
  const mainImage = `${BASE}images/${entry.id}.webp`;
  const hoverImage = `${BASE}images/${entry.hoverFile}`;
  const thirdImage = `${BASE}images/${entry.thirdFile}`;

  const gallery: ProductGalleryImage[] = [
    { src: mainImage, alt: entry.imageAlt },
    { src: hoverImage, alt: entry.hoverImageAlt },
    { src: thirdImage, alt: entry.thirdAlt },
  ];

  return {
    id: entry.id,
    name: entry.name,
    category: entry.category,
    brand: '',
    price: entry.price,
    previousPrice: entry.previousPrice,
    unit: entry.unit,
    shortDescription: entry.description,
    description: entry.description,
    image: mainImage,
    imageAlt: entry.imageAlt,
    hoverImage,
    hoverImageAlt: entry.hoverImageAlt,
    gallery,
    sizeLabel: entry.sizeLabel,
    sizeOptions: entry.sizeOptions,
    sizeFacets: entry.sizeFacets,
    colorVariants: entry.colorVariants,
    rating: entry.rating,
    reviewCount: entry.reviews.length,
    reviews: entry.reviews,
    specs: entry.specs,
    tags: entry.tags,
    featured: entry.featured,
    isNew: entry.isNew,
    inStock: entry.inStock ?? true,
  };
});
