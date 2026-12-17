import { useState, type MouseEvent } from 'react';
import { STORE_CONFIG } from '../config/store';
import {
  COPY_SERVICES,
  COPY_SERVICE_NOTICE,
  UNHEVAL_AREAS,
  UNHEVAL_EXAM_MODALITIES,
  UNHEVAL_EXAM_YEARS,
} from '../data/services';
import type { CartItem } from '../types/product';
import { formatPrice } from '../utils/formatPrice';
import { Reveal } from './Reveal';
import { StoreIcon } from './StoreIcon';

const EXAM_MIN_YEAR = Math.min(...UNHEVAL_EXAM_YEARS);
const EXAM_MAX_YEAR = Math.max(...UNHEVAL_EXAM_YEARS);

interface ServicesSectionProps {
  onAddExamToCart: (
    item: CartItem,
    options?: { animate?: boolean; sourceElement?: HTMLElement | null },
  ) => void;
  onOpenCart: () => void;
}

function splitExamArea(area: string): { title: string; careers: string } {
  const match = /^(.+?)\s*\(([^)]+)\)\s*$/.exec(area);
  if (!match) return { title: area, careers: '' };
  return { title: match[1].trim(), careers: match[2].trim() };
}

export function ServicesSection({ onAddExamToCart, onOpenCart }: ServicesSectionProps) {
  const [selectedModalityId, setSelectedModalityId] = useState(UNHEVAL_EXAM_MODALITIES[0].id);
  const [selectedArea, setSelectedArea] = useState(UNHEVAL_AREAS[0]);
  const [selectedYear, setSelectedYear] = useState<number>(UNHEVAL_EXAM_YEARS[0]);
  const [addedExamLabel, setAddedExamLabel] = useState('');

  const activeModality =
    UNHEVAL_EXAM_MODALITIES.find((m) => m.id === selectedModalityId) ??
    UNHEVAL_EXAM_MODALITIES[0];

  const handleAddExam = (event: MouseEvent<HTMLButtonElement>) => {
    const shortArea = selectedArea.split('—')[0].trim();
    const key = `unheval::${activeModality.id}::${shortArea}::${selectedYear}`;

    onAddExamToCart(
      {
        key,
        productId: `unheval-${activeModality.id}`,
        name: `Examen UNHEVAL — ${activeModality.title}`,
        categoryLabel: 'Exámenes UNHEVAL',
        unitPrice: activeModality.price,
        unit: 'Compilado impreso',
        quantity: 1,
        customMeta: `${shortArea} · Año ${selectedYear}`,
      },
      { sourceElement: event.currentTarget },
    );

    setAddedExamLabel(`${activeModality.title} · ${shortArea} (${selectedYear})`);
  };

  return (
    <section
      id="servicios"
      className="counter-band"
      aria-labelledby="services-heading"
    >
      <div className="container counter-grid">
        <div className="counter-copy">
          <h2 id="services-heading">Mostrador de copias y exámenes UNHEVAL</h2>
          <p className="counter-lead">
            Atención presencial directa en <strong>{STORE_CONFIG.pickupAddress}</strong> para
            estudiantes, docentes y oficinas.
          </p>

          <ul className="counter-services">
            {COPY_SERVICES.map((service, serviceIndex) => (
              <Reveal as="li" key={service.id} index={serviceIndex} className="counter-service-card">
                <div className="counter-service-head">
                  <span className="counter-service-icon">
                    <StoreIcon name={service.id === 'fotocopias' ? 'copy' : 'book'} size={18} />
                  </span>
                  <h3>{service.title}</h3>
                </div>
                <p className="counter-service-summary">{service.summary}</p>
                <ul className="counter-service-details">
                  {service.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </ul>

          <p className="counter-notice" role="note">
            {COPY_SERVICE_NOTICE}
          </p>
        </div>

        <Reveal className="exam-sheet" index={1}>
          <div className="exam-sheet-head">
            <h3>Exámenes de Admisión UNHEVAL</h3>
            <p>
              Compilados impresos del <strong>{EXAM_MIN_YEAR}</strong> al{' '}
              <strong>{EXAM_MAX_YEAR}</strong> por modalidad, área académica y año.
            </p>
          </div>

          <div className="exam-builder">
            <fieldset className="exam-fieldset">
              <legend className="exam-label">1. Elige la modalidad</legend>
              <div className="exam-modality-grid">
                {UNHEVAL_EXAM_MODALITIES.map((modality) => {
                  const isSelected = selectedModalityId === modality.id;
                  return (
                    <label
                      key={modality.id}
                      className={`exam-modality-option${isSelected ? ' is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="unheval-modality"
                        value={modality.id}
                        checked={isSelected}
                        onChange={() => {
                          setSelectedModalityId(modality.id);
                          setAddedExamLabel('');
                        }}
                      />
                      <span className="exam-modality-body">
                        <strong>{modality.title}</strong>
                        <small>{modality.subtitle}</small>
                      </span>
                      <span className="exam-modality-price">{formatPrice(modality.price)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="exam-selects">
              <div className="form-field">
                <label htmlFor="exam-area" className="exam-label">
                  2. Área / carreras
                </label>
                <select
                  id="exam-area"
                  className="field-select"
                  value={selectedArea}
                  onChange={(e) => {
                    setSelectedArea(e.target.value);
                    setAddedExamLabel('');
                  }}
                >
                  {UNHEVAL_AREAS.map((area) => {
                    const { title } = splitExamArea(area);
                    return (
                      <option key={area} value={area}>
                        {title}
                      </option>
                    );
                  })}
                </select>
                {splitExamArea(selectedArea).careers && (
                  <p className="exam-area-careers">
                    Carreras: {splitExamArea(selectedArea).careers}
                  </p>
                )}
              </div>

              <div className="form-field exam-year-field">
                <label htmlFor="exam-year" className="exam-label">
                  3. Año
                </label>
                <select
                  id="exam-year"
                  className="field-select"
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(Number(e.target.value));
                    setAddedExamLabel('');
                  }}
                >
                  {UNHEVAL_EXAM_YEARS.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="exam-sheet-footer">
              <p className="exam-coverage">{activeModality.coverage}</p>
              <p className="exam-price-note">
                Precios referenciales por compilado. Confirmamos disponibilidad e impresión en
                mostrador.
              </p>
              <button
                type="button"
                className="button button-primary exam-submit-btn"
                onClick={handleAddExam}
              >
                Agregar examen al pedido · {formatPrice(activeModality.price)}
              </button>
            </div>

            {addedExamLabel && (
              <div className="exam-added-status" role="status">
                <span>Agregado: {addedExamLabel}</span>
                <button type="button" className="text-link" onClick={onOpenCart}>
                  Abrir pedido
                </button>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
