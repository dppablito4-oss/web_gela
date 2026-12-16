import type { CopyServiceItem, UnhevalExamModality } from '../types/product';

export const COPY_SERVICES: CopyServiceItem[] = [
  {
    id: 'fotocopias',
    title: 'Fotocopias B/N y a color',
    summary: 'Copias nítidas al instante sobre papel bond A4, A3 y tamaño oficio.',
    details: [
      'Fotocopias en blanco y negro de alta legibilidad',
      'Fotocopias a color para láminas, mapas y material didáctico',
      'Atención rápida por unidad o en volumen para colegios y oficinas',
    ],
  },
  {
    id: 'espiralados-anillados',
    title: 'Espiralados y anillados',
    summary: 'Acabado ordenado y resistente para separatas, compendios y cuadernos.',
    details: [
      'Tapas transparentes y contratapas de colores en stock',
      'Distintos diámetros según la cantidad de hojas',
      'Ideal para bancos de preguntas, guías y material de estudio',
    ],
  },
];

export const COPY_SERVICE_NOTICE =
  'Importante: nuestro servicio en tienda es exclusivamente de fotocopiado, espiralado y anillado. No ofrecemos servicios de impresión digital ni escaneo.';

export const UNHEVAL_EXAMS_START_YEAR = 2020;

export const UNHEVAL_EXAM_MODALITIES: UnhevalExamModality[] = [
  {
    id: 'examen-general',
    title: 'Examen General',
    subtitle: 'Modalidades I y II',
    coverage: 'Todas las áreas y carreras profesionales',
  },
  {
    id: 'examen-modalidades',
    title: 'Examen de Modalidades',
    subtitle: 'Traslados, graduados y otras modalidades',
    coverage: 'Clasificado por área y carrera',
  },
  {
    id: 'quinto-preferencial',
    title: 'Quinto Preferencial',
    subtitle: 'Postulantes de 5.º de secundaria',
    coverage: 'Todas las áreas de postulación',
  },
  {
    id: 'cepreval',
    title: 'CEPREVAL',
    subtitle: 'Exámenes del Centro Preuniversitario',
    coverage: 'Compilados por ciclo, área y año',
  },
];
