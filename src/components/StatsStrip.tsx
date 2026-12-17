import { CATEGORIES } from '../data/categories';
import { UNHEVAL_AREAS, UNHEVAL_EXAM_MODALITIES, UNHEVAL_EXAM_YEARS } from '../data/services';
import CountUp from './reactbits/CountUp';
import { StoreIcon, type StoreIconName } from './StoreIcon';

interface StatCardMeta {
  id: string;
  icon: StoreIconName;
  value: number;
  label: string;
  detail: string;
}

const STORE_STATS: StatCardMeta[] = [
  {
    id: 'catalog-categories',
    icon: 'layoutGrid',
    value: CATEGORIES.length,
    label: 'Categorías organizadas',
    detail: 'Búsqueda directa para colegio y universidad',
  },
  {
    id: 'exam-years',
    icon: 'graduationCap',
    value: UNHEVAL_EXAM_YEARS.length,
    label: 'Años de exámenes UNHEVAL',
    detail: `Compilados impresos ${UNHEVAL_EXAM_YEARS[UNHEVAL_EXAM_YEARS.length - 1]}–${UNHEVAL_EXAM_YEARS[0]}`,
  },
  {
    id: 'exam-areas',
    icon: 'book',
    value: UNHEVAL_AREAS.length,
    label: 'Áreas académicas cubiertas',
    detail: `${UNHEVAL_EXAM_MODALITIES.length} modalidades de admisión`,
  },
];

export function StatsStrip({ productCount }: { productCount: number }) {
  const stats: StatCardMeta[] = [
    {
      id: 'catalog-items',
      icon: 'package',
      value: productCount,
      label: 'Artículos en catálogo',
      detail: 'Útiles, cuadernos, papel bond y oficina',
    },
    ...STORE_STATS,
  ];
  return (
    <section className="stats-strip" aria-labelledby="stats-heading">
      <div className="container">
        <h2 id="stats-heading" className="sr-only">
          Resumen del catálogo y exámenes disponibles en Copias Gela
        </h2>
        <ul className="stats-grid">
          {stats.map((stat) => (
            <li key={stat.id} className="stat-card">
              <div className="stat-card-top">
                <span className="stat-card-icon" aria-hidden="true">
                  <StoreIcon name={stat.icon} size={20} brand />
                </span>
                <div className="stat-number">
                  <CountUp
                    from={0}
                    to={stat.value}
                    duration={1.5}
                    trigger="view"
                    easing="easeOut"
                  />
                </div>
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
