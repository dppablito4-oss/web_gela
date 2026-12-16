import {
  COPY_SERVICES,
  COPY_SERVICE_NOTICE,
  UNHEVAL_EXAMS_START_YEAR,
  UNHEVAL_EXAM_MODALITIES,
} from '../data/services';

export function ServicesSection() {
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
              Además de nuestra librería, atendemos fotocopiado en tienda y material de admisión
              UNHEVAL.
            </p>
          </div>
        </div>

        <div className="services-grid">
          <div className="service-panel">
            <div className="service-panel-kicker">Servicios de copiado</div>
            <h3 className="service-panel-title">Fotocopias, espiralados y anillados</h3>
            <p className="service-panel-intro">
              Atención directa en mostrador para estudiantes, docentes y oficinas.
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
            <div className="service-panel-kicker">Material académico</div>
            <h3 className="service-panel-title">Exámenes de Admisión UNHEVAL</h3>
            <p className="service-panel-intro">
              Disponibles desde el <strong>{UNHEVAL_EXAMS_START_YEAR} en adelante</strong>,
              organizados por áreas, años y todas las carreras profesionales de la UNHEVAL.
            </p>

            <ul className="exam-grid">
              {UNHEVAL_EXAM_MODALITIES.map((modality) => (
                <li key={modality.id} className="exam-card">
                  <h4 className="exam-card-title">{modality.title}</h4>
                  <p className="exam-card-sub">{modality.subtitle}</p>
                  <p className="exam-card-coverage">{modality.coverage}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
