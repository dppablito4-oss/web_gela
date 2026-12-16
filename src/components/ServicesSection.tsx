import { useState } from 'react';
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

interface ServicesSectionProps {
  onAddExamToCart: (item: CartItem) => void;
}

export function ServicesSection({ onAddExamToCart }: ServicesSectionProps) {
  const [selectedModalityId, setSelectedModalityId] = useState(UNHEVAL_EXAM_MODALITIES[0].id);
  const [selectedArea, setSelectedArea] = useState(UNHEVAL_AREAS[0]);
  const [selectedYear, setSelectedYear] = useState<number>(UNHEVAL_EXAM_YEARS[0]);
  const [addedExamMessage, setAddedExamMessage] = useState(false);

  const activeModality =
    UNHEVAL_EXAM_MODALITIES.find((m) => m.id === selectedModalityId) ??
    UNHEVAL_EXAM_MODALITIES[0];

  const handleAddExam = () => {
    const shortArea = selectedArea.split('—')[0].trim();
    const key = `unheval::${activeModality.id}::${shortArea}::${selectedYear}`;

    onAddExamToCart({
      key,
      productId: `unheval-${activeModality.id}`,
      name: `Examen UNHEVAL — ${activeModality.title}`,
      categoryLabel: 'Exámenes UNHEVAL',
      unitPrice: activeModality.price,
      unit: 'Compilado impreso',
      quantity: 1,
      customMeta: `${shortArea} · Año ${selectedYear}`,
    });

    setAddedExamMessage(true);
    window.setTimeout(() => setAddedExamMessage(false), 2000);
  };

  return (
    <section
      id="servicios"
      className="services-section"
      aria-labelledby="services-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <h2 id="services-heading" className="section-title">
              También en Copias Gela
            </h2>
            <p className="section-subtitle">
              Atención en mostrador en <strong>{STORE_CONFIG.pickupAddress}</strong>.
            </p>
          </div>
        </div>

        <div className="services-grid">
          <div className="service-panel">
            <div className="service-panel-kicker">Servicios de copiado</div>
            <h3 className="service-panel-title">Fotocopias, espiralados y anillados</h3>
            <p className="service-panel-intro">
              Atención directa en tienda para estudiantes, docentes y oficinas.
            </p>

            <ul className="service-list">
              {COPY_SERVICES.map((service) => (
                <li key={service.id} className="service-item">
                  <h4 className="service-item-title">{service.title}</h4>
                  <p className="service-item-text">{service.summary}</p>
                </li>
              ))}
            </ul>

            <p className="service-notice" role="note">
              {COPY_SERVICE_NOTICE}
            </p>
          </div>

          <div className="service-panel">
            <div className="service-panel-kicker">Material académico · Agregable al pedido</div>
            <h3 className="service-panel-title">Exámenes de Admisión UNHEVAL</h3>
            <p className="service-panel-intro">
              Disponibles desde el <strong>2020 en adelante</strong> para todas las áreas y
              carreras profesionales. Elige la modalidad, el área y el año para añadirlo a tu
              pedido:
            </p>

            <div className="exam-builder">
              <div className="form-field">
                <label htmlFor="exam-modality" className="filter-label">
                  Modalidad
                </label>
                <select
                  id="exam-modality"
                  className="filter-select"
                  value={selectedModalityId}
                  onChange={(e) => setSelectedModalityId(e.target.value)}
                >
                  {UNHEVAL_EXAM_MODALITIES.map((modality) => (
                    <option key={modality.id} value={modality.id}>
                      {modality.title} ({formatPrice(modality.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="exam-area" className="filter-label">
                  Área / Carreras profesionales
                </label>
                <select
                  id="exam-area"
                  className="filter-select"
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                >
                  {UNHEVAL_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>

              <div className="exam-builder-row">
                <div className="form-field" style={{ maxWidth: '140px' }}>
                  <label htmlFor="exam-year" className="filter-label">
                    Año
                  </label>
                  <select
                    id="exam-year"
                    className="filter-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                  >
                    {UNHEVAL_EXAM_YEARS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ alignSelf: 'flex-end', flex: 1 }}
                  onClick={handleAddExam}
                >
                  {addedExamMessage
                    ? '¡Examen agregado al pedido!'
                    : `Agregar examen · ${formatPrice(activeModality.price)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
