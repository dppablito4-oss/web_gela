import { StoreIcon } from './StoreIcon';

const MARQUEE_ITEMS = [
  'Útiles escolares',
  'Exámenes UNHEVAL 2020–2026',
  'Fotocopias B/N y color',
  'Espiralados y anillados',
  'Frente a la UNHEVAL',
  'Papelería y oficina',
];

export function MarqueeStrip() {
  return (
    <section className="marquee-strip" aria-label="Servicios y rubros de Copias Gela">
      <div className="marquee-track">
        <div className="marquee-group">
          {MARQUEE_ITEMS.map((item) => (
            <span key={item} className="marquee-item">
              <span className="marquee-text">{item}</span>
              <span className="marquee-separator" aria-hidden="true">
                <StoreIcon name="diamond" size={16} brand />
              </span>
            </span>
          ))}
        </div>
        <div className="marquee-group" aria-hidden="true">
          {MARQUEE_ITEMS.map((item) => (
            <span key={`dup-${item}`} className="marquee-item">
              <span className="marquee-text">{item}</span>
              <span className="marquee-separator">
                <StoreIcon name="diamond" size={16} brand />
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
