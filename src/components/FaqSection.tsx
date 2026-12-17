import { useState } from 'react';
import { STORE_CONFIG } from '../config/store';
import { StoreIcon } from './StoreIcon';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'ubicacion-horario',
    question: '¿Dónde queda Copias Gela y cómo recojo mi pedido?',
    answer: `Estamos ubicados en ${STORE_CONFIG.pickupAddress}, Huánuco. Una vez que armas tu lista aquí y envías tu ticket por WhatsApp, preparamos tus útiles o exámenes para que los recojas directo en mostrador sin colas.`,
  },
  {
    id: 'examenes-unheval',
    question: '¿Qué años y modalidades de exámenes UNHEVAL tienen?',
    answer:
      'Contamos con compilados impresos del 2020 al 2026 clasificados por área académica (Áreas I a V) en cuatro modalidades: Examen General I y II, Examen de Modalidades, Quinto Preferencial y CEPREVAL.',
  },
  {
    id: 'servicios-copiado',
    question: '¿Realizan impresiones digitales desde USB o escaneo?',
    answer:
      'No. Nuestro servicio en mostrador es exclusivamente de fotocopias en blanco y negro o a color, además de espiralados y anillados con tapas transparentes o de colores según el grosor del documento.',
  },
  {
    id: 'envio-local',
    question: '¿Cómo funciona el envío local gratis y el recojo en tienda?',
    answer:
      'El recojo presencial frente a la UNHEVAL siempre es gratuito sin monto mínimo. Para entregas locales coordinadas en Huánuco urbano, los pedidos desde S/ 50.00 desbloquean envío gratis automáticamente en el panel del pedido.',
  },
  {
    id: 'favoritos-navegador',
    question: '¿Necesito crear una cuenta para guardar productos favoritos?',
    answer:
      'No necesitas cuenta ni registro. Al pulsar el corazón en cualquier producto, se guarda automáticamente en la memoria local (localStorage) de este navegador para volver a verlo cuando quieras.',
  },
  {
    id: 'medios-pago',
    question: '¿Qué medios de pago aceptan al confirmar o recoger?',
    answer:
      'Puedes pagar en mostrador o al coordinar tu pedido usando Yape, Plin o efectivo. Selecciona tu preferencia dentro del panel de tu pedido para que aparezca directamente en tu ticket.',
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
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-btn-${item.id}`;

            return (
              <div
                key={item.id}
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
                  role="region"
                  aria-labelledby={buttonId}
                  className="faq-panel"
                  aria-hidden={!isOpen}
                >
                  <div className="faq-panel-inner">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
