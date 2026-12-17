import { useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { UNHEVAL_EXAM_YEARS } from '../data/services';
import { Reveal } from './Reveal';
import { StoreIcon } from './StoreIcon';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const EXAM_MIN_YEAR = Math.min(...UNHEVAL_EXAM_YEARS);
const EXAM_MAX_YEAR = Math.max(...UNHEVAL_EXAM_YEARS);

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'ubicacion-horario',
    question: '¿Dónde queda Copias Gela y cuál es su horario de atención?',
    answer: `Estamos ubicados en ${STORE_CONFIG.pickupAddress}, Huánuco. Atendemos ${STORE_CONFIG.hoursSummary}. Confirma la disponibilidad y tu hora de recojo por WhatsApp antes de acercarte.`,
  },
  {
    id: 'examenes-unheval',
    question: '¿Qué años y modalidades de exámenes UNHEVAL tienen?',
    answer: `Contamos con compilados impresos del ${EXAM_MIN_YEAR} al ${EXAM_MAX_YEAR} clasificados por área académica (Áreas I a V) en cuatro modalidades: Examen General I y II, Examen de Modalidades, Quinto Preferencial y CEPREVAL.`,
  },
  {
    id: 'servicios-copiado',
    question: '¿Realizan impresiones digitales desde USB o escaneo?',
    answer:
      'No. Nuestro servicio en mostrador es exclusivamente de fotocopias en blanco y negro o a color, además de espiralados y anillados con tapas transparentes o de colores según el grosor del documento.',
  },
  {
    id: 'favoritos-navegador',
    question: '¿Necesito crear una cuenta para guardar productos favoritos?',
    answer:
      'No necesitas cuenta ni registro. Al pulsar el corazón en cualquier producto, se guarda automáticamente en la memoria local (localStorage) de este navegador para volver a verlo cuando quieras.',
  },
  {
    id: 'medios-pago',
    question: '¿Cómo confirmo y pago mi pedido?',
    answer:
      'Arma tu pedido, revisa la boleta y envíala por WhatsApp. Confirmamos disponibilidad y coordinas el pago directamente al recoger en mostrador frente a la UNHEVAL.',
  },
];

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container faq-layout">
        <div className="faq-intro">
          <h2 id="faq-heading">Preguntas frecuentes</h2>
          <p>
            Resuelve rápido tus dudas sobre útiles escolares, fotocopias, exámenes UNHEVAL y recojo
            en mostrador.
          </p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item, itemIndex) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <Reveal
                key={item.id}
                index={itemIndex}
                className={`faq-item${isOpen ? ' is-open' : ''}`}
              >
                <h3 className="faq-question-heading">
                  <button
                    id={buttonId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="faq-plus-icon" aria-hidden="true">
                      <StoreIcon name="plus" size={18} />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  className="faq-panel"
                  aria-hidden={!isOpen}
                >
                  <div className="faq-panel-inner">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
