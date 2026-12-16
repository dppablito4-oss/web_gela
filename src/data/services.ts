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

export const UNHEVAL_EXAM_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];

export const UNHEVAL_AREAS = [
  'Área I — Ciencias de la Salud (Medicina, Enfermería, Obstetricia, Odontología, Psicología)',
  'Área II — Ciencias Sociales y Educación (Derecho, Comunicación, Sociología, Educación)',
  'Área III — Ciencias Económicas y Empresariales (Administración, Contabilidad, Economía, Turismo)',
  'Área IV — Ingeniería (Civil, Sistemas, Industrial, Arquitectura)',
  'Área V — Ciencias Agrarias y Veterinaria (Agronomía, Agroindustrial, Medicina Veterinaria)',
];

export const UNHEVAL_EXAM_MODALITIES: UnhevalExamModality[] = [
  {
    id: 'examen-general-i-ii',
    title: 'Examen General (Modalidades I y II)',
    subtitle: 'Admisión ordinaria I y II',
    coverage: 'Todas las áreas y carreras profesionales',
    price: 5.0,
  },
  {
    id: 'examen-modalidades',
    title: 'Examen de Modalidades',
    subtitle: 'Traslados, graduados y otras modalidades',
    coverage: 'Clasificado por área y carrera',
    price: 5.0,
  },
  {
    id: 'quinto-preferencial',
    title: 'Quinto Preferencial',
    subtitle: 'Postulantes de 5.º de secundaria',
    coverage: 'Todas las áreas de postulación',
    price: 5.0,
  },
  {
    id: 'cepreval',
    title: 'CEPREVAL',
    subtitle: 'Exámenes del Centro Preuniversitario',
    coverage: 'Compilados por ciclo, área y año',
    price: 6.0,
  },
];
