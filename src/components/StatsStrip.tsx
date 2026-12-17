import CountUp from './reactbits/CountUp';
import { Reveal } from './Reveal';
import { StoreIcon, type StoreIconName } from './StoreIcon';

interface TrustItem {
  id: string;
  icon: StoreIconName;
  title: string;
  detail: string;
  /** Si existe, el título lleva un contador animado antes del texto. */
  counter?: { to: number; prefix: string };
}

/** Franja cualitativa: no muestra cifras del catálogo porque crecerá desde el CMS. */
const TRUST_ITEMS: TrustItem[] = [
  {
    id: 'experiencia',
    icon: 'clock',
    title: 'años de experiencia',
    detail: 'Atención de confianza para estudiantes, docentes y oficinas de Huánuco.',
    counter: { to: 30, prefix: '+' },
  },
  {
    id: 'precios',
    icon: 'tag',
    title: 'Precios competitivos',
    detail: 'Consulta precios y disponibilidad en mostrador antes de recoger.',
  },
  {
    id: 'unheval',
    icon: 'graduationCap',
    title: 'Exámenes de admisión UNHEVAL',
    detail: 'Compilados impresos por modalidad y área académica.',
  },
  {
    id: 'surtido',
    icon: 'papeleria',
    title: 'Útiles, papelería y oficina',
    detail: 'Además, fotocopias y espiralados para tus trabajos.',
  },
];

export function StatsStrip() {
  return (
    <section className="stats-strip" aria-labelledby="stats-heading">
      <div className="container">
        <h2 id="stats-heading" className="sr-only">
          Por qué elegir Copias Gela
        </h2>
        <ul className="stats-grid">
          {TRUST_ITEMS.map((item, index) => (
            <Reveal as="li" key={item.id} index={index} className="stat-card">
              <span className="stat-card-icon" aria-hidden="true">
                <StoreIcon name={item.icon} size={20} brand />
              </span>
              <p className="stat-title">
                {item.counter && (
                  <span className="stat-number">
                    <CountUp
                      from={0}
                      to={item.counter.to}
                      prefix={item.counter.prefix}
                      duration={1.5}
                      trigger="view"
                      easing="easeOut"
                    />
                  </span>
                )}{' '}
                {item.title}
              </p>
              <p className="stat-detail">{item.detail}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
