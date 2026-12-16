import { CATEGORIES } from '../data/categories';
import { DEMO_PRODUCTS } from '../data/demoCatalog';
import { UNHEVAL_AREAS, UNHEVAL_EXAM_MODALITIES, UNHEVAL_EXAM_YEARS } from '../data/services';
import CountUp from './reactbits/CountUp';

const STORE_STATS = [
  {
    id: 'catalog-items',
    value: DEMO_PRODUCTS.length,
    label: 'Artículos en catálogo',
    detail: 'Útiles, cuadernos, papel bond y oficina',
  },
  {
    id: 'catalog-categories',
    value: CATEGORIES.length,
    label: 'Categorías organizadas',
    detail: 'Búsqueda directa para colegio y universidad',
  },
  {
    id: 'exam-years',
    value: UNHEVAL_EXAM_YEARS.length,
    label: 'Años de exámenes UNHEVAL',
    detail: `Compilados impresos ${UNHEVAL_EXAM_YEARS[UNHEVAL_EXAM_YEARS.length - 1]}–${UNHEVAL_EXAM_YEARS[0]}`,
  },
  {
    id: 'exam-areas',
    value: UNHEVAL_AREAS.length,
    label: 'Áreas académicas cubiertas',
    detail: `${UNHEVAL_EXAM_MODALITIES.length} modalidades de admisión`,
  },
];

export function StatsStrip() {
  return (
    <section className="stats-strip" aria-labelledby="stats-heading">
      <div className="container">
        <h2 id="stats-heading" className="sr-only">
          Resumen del catálogo y exámenes disponibles en Copias Gela
        </h2>
        <ul className="stats-grid">
          {STORE_STATS.map((stat) => (
            <li key={stat.id} className="stat-card">
              <div className="stat-number">
                <CountUp
                  from={0}
                  to={stat.value}
                  duration={1.5}
                  trigger="view"
                  easing="easeOut"
                />
              </div>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-detail">{stat.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
