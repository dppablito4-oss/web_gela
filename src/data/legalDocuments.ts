export type LegalDocId = 'terminos' | 'privacidad' | 'cookies';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface CookieRow {
  name: string;
  provider: string;
  type: string;
  purpose: string;
  duration: string;
}

export interface LegalDocument {
  id: LegalDocId;
  title: string;
  shortLabel: string;
  subtitle: string;
  sections: LegalSection[];
  cookieTable?: CookieRow[];
}

export const LEGAL_ENTITY = {
  ownerName: '[NOMBRE COMPLETO O RAZÓN SOCIAL DEL TITULAR]',
  documentId: '[RUC O DNI DEL TITULAR]',
  brand: 'Copias Gela',
  url: 'https://copiasgela.sypablitodp.site',
  address: 'Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112, Huánuco, Perú',
  legalEmail: 'pabloclsa87@gmail.com',
  whatsappDisplay: '+51 918 165 428',
  whatsappUrl: 'https://wa.me/51918165428',
  feedbackUrl: 'https://space.sypablitodp.site',
  lastUpdated: '17 de diciembre de 2026',
} as const;

export const LEGAL_DRAFT_NOTICE =
  'Nota: Estos textos constituyen un borrador funcional generado con apoyo de inteligencia artificial. Completa los campos entre corchetes ([NOMBRE...] y [RUC/DNI...]) antes de la publicación definitiva y valida su alcance con un profesional legal en Perú.';

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocument> = {
  terminos: {
    id: 'terminos',
    title: 'Términos y Condiciones de Uso',
    shortLabel: 'Términos y Condiciones',
    subtitle: `Titular: ${LEGAL_ENTITY.ownerName} · Última actualización: ${LEGAL_ENTITY.lastUpdated}`,
    sections: [
      {
        heading: '1. Identificación del titular y aceptación',
        paragraphs: [
          `El presente sitio web (${LEGAL_ENTITY.url}) es operado bajo la marca comercial ${LEGAL_ENTITY.brand}, cuya titularidad corresponde a ${LEGAL_ENTITY.ownerName}, con documento de identidad / RUC ${LEGAL_ENTITY.documentId} y domicilio comercial en ${LEGAL_ENTITY.address}.`,
          `Canales de contacto y sugerencias de mejora web: WhatsApp ${LEGAL_ENTITY.whatsappDisplay}, correo electrónico ${LEGAL_ENTITY.legalEmail} y portal ${LEGAL_ENTITY.feedbackUrl}.`,
          'Al navegar en la web, armar una lista de pedido o enviarla por WhatsApp, el usuario declara haber leído y aceptado estos Términos y Condiciones.',
        ],
      },
      {
        heading: '2. Objeto del sitio web y acceso',
        paragraphs: [
          'La web permite consultar el catálogo de útiles escolares, papelería, artículos de oficina, servicios de fotocopiado, espiralados y compilados impresos de exámenes de admisión UNHEVAL, así como generar una boleta referencial para coordinar disponibilidad y recojo presencial.',
          'El acceso al catálogo público es gratuito y no requiere registro de cuenta. El acceso al panel de administración (#admin) está restringido exclusivamente a personal autorizado de la tienda.',
        ],
      },
      {
        heading: '3. Propiedad intelectual e industrial',
        paragraphs: [
          'Los textos, código fuente, diseño visual, logotipos e imágenes propias de Copias Gela pertenecen a su titular o se usan con autorización. Las marcas de útiles y papelería mostradas pertenecen a sus respectivos fabricantes.',
          'Los servicios de fotocopiado, espiralado y compilados académicos se prestan en mostrador respetando la normativa vigente sobre derechos de autor y uso académico.',
        ],
      },
      {
        heading: '4. Disponibilidad, stock en tienda y regla de reserva (máx. 30 min)',
        paragraphs: [
          'Los precios y la disponibilidad mostrados en la web son referenciales y están sujetos al stock físico en mostrador. Debido a la venta presencial continua, un artículo disponible al momento de armar la lista puede agotarse minutos después si aún no cuenta con confirmación ni reserva.',
        ],
        bullets: [
          'Si el cliente no ha recibido confirmación de reserva por WhatsApp, el producto sigue disponible para venta presencial en tienda.',
          'Una vez confirmada la reserva por WhatsApp con una hora de recojo acordada, la tienda separará el pedido hasta un máximo de 30 minutos adicionales a la hora indicada (por ejemplo, si indicó recojo a las 3:00 p. m., la reserva se mantiene hasta las 3:30 p. m.).',
          'Transcurridos esos 30 minutos de tolerancia sin que el cliente se acerque a recoger, la reserva se libera automáticamente para venta al público sin lugar a reclamo si otro cliente adquiere el producto.',
        ],
      },
      {
        heading: '5. Pagos exclusivamente presenciales',
        paragraphs: [
          'Esta web no procesa pagos en línea ni utiliza pasarelas de pago como Mercado Pago, Stripe, PayPal u otras. Nunca solicitamos datos de tarjetas de crédito o débito por la web.',
          'El pago total del pedido se realiza de forma presencial en el mostrador de la tienda al momento del recojo.',
        ],
      },
      {
        heading: '6. Verificación en mostrador y política de no cambios ni devoluciones',
        paragraphs: [
          'Para evitar inconvenientes, nuestro personal verifica junto con el cliente el estado y funcionamiento de cada producto antes de entregarlo en mostrador (por ejemplo: comprobar que el lapicero pinte correctamente, que la goma esté fresca, que la témpera no esté seca y que las copias o espiralados estén conformes).',
          'Una vez entregado y retirado el producto de la tienda, no se aceptan cambios ni devoluciones bajo ninguna circunstancia (y menos aún transcurridas 24 horas desde la entrega).',
          'Lo anterior se entiende sin perjuicio de los derechos irrenunciables que asisten al consumidor conforme al Código de Protección y Defensa del Consumidor (Ley N.º 29571) y del acceso al Libro de Reclamaciones disponible en nuestro establecimiento.',
        ],
      },
      {
        heading: '7. Funciones futuras de asistencia con Inteligencia Artificial',
        paragraphs: [
          'Actualmente el sitio web no ofrece funciones de inteligencia artificial al público. A futuro, podrá incorporar una mascota o asistente virtual de carácter consultivo para orientar búsquedas en el catálogo.',
          'Dicho asistente será únicamente referencial y no automatizará pedidos, reservas ni pagos. Dado que los modelos de IA pueden generar respuestas inexactas, toda información sobre precios, stock o servicios deberá confirmarse en mostrador o por WhatsApp, y el usuario deberá evitar ingresar datos personales sensibles en futuras consultas.',
        ],
      },
      {
        heading: '8. Enlaces a terceros, limitación de responsabilidad y ley aplicable',
        paragraphs: [
          'El sitio contiene enlaces hacia WhatsApp y hacia el portal del desarrollador. Copias Gela no controla la disponibilidad ni las políticas de dichas plataformas externas.',
          'Nos reservamos el derecho de actualizar estos términos cuando cambien nuestras condiciones operativas. Estos términos se rigen por las leyes de la República del Perú y cualquier controversia se someterá a los jueces y tribunales competentes de Huánuco, Perú.',
        ],
      },
    ],
  },
  privacidad: {
    id: 'privacidad',
    title: 'Política de Privacidad',
    shortLabel: 'Política de Privacidad',
    subtitle: `Ley N.º 29733 (Perú) · Última actualización: ${LEGAL_ENTITY.lastUpdated}`,
    sections: [
      {
        heading: '1. Responsable del tratamiento y contacto',
        paragraphs: [
          `El responsable del tratamiento de los datos personales recabados a través de ${LEGAL_ENTITY.url} es ${LEGAL_ENTITY.ownerName} (RUC / DNI ${LEGAL_ENTITY.documentId}), con domicilio en ${LEGAL_ENTITY.address}.`,
          `Para consultas o ejercicio de derechos sobre datos personales puedes escribir a ${LEGAL_ENTITY.legalEmail} o comunicarte por WhatsApp al ${LEGAL_ENTITY.whatsappDisplay}.`,
        ],
      },
      {
        heading: '2. Datos personales que recopilamos y cómo los obtenemos',
        bullets: [
          'Datos de pedido opcionales: el nombre y la nota que escribas en el carrito se guardan únicamente en la memoria local de tu navegador para mostrar la boleta y se envían solo si decides abrir el chat de WhatsApp.',
          'Consultas y sugerencias: los mensajes que nos envíes voluntariamente por WhatsApp o por correo electrónico.',
          'Datos técnicos y de navegación: dirección IP técnica en servidores de alojamiento y, cuando se habilite Google Analytics, métricas agregadas de uso (páginas vistas, tipo de dispositivo) sujetas a tu consentimiento de cookies.',
          'Administración (#admin): credenciales de correo e inicio de sesión exclusivamente para personal autorizado en Supabase Auth.',
        ],
      },
      {
        heading: '3. Finalidad del tratamiento y base legal',
        bullets: [
          'Atender consultas, confirmar stock y gestionar reservas de recojo en mostrador (ejecución de la relación comercial solicitada por el usuario).',
          'Recordar tu carrito, favoritos, tema visual y aceptación de avisos en el navegador (interés legítimo y necesidad técnica del servicio).',
          'Medir el uso del sitio para mejorar el catálogo mediante Google Analytics cuando sea activado (consentimiento del usuario).',
        ],
      },
      {
        heading: '4. Conservación de los datos',
        paragraphs: [
          'Los datos del carrito, favoritos, tema y consentimientos almacenados en tu navegador permanecen allí hasta que los borres o limpies los datos del sitio. Los mensajes enviados por WhatsApp o correo se conservan el tiempo necesario para atender el pedido, la consulta o cumplir obligaciones legales aplicables en Perú.',
        ],
      },
      {
        heading: '5. Destinatarios y transferencias internacionales',
        paragraphs: [
          'No vendemos ni cedemos tus datos a terceros con fines publicitarios. Para operar la web se utilizan proveedores tecnológicos que pueden alojar o procesar datos fuera del Perú con garantías estándar:',
        ],
        bullets: [
          'GitHub Pages (alojamiento estático del sitio web).',
          'Supabase (base de datos del catálogo de productos, almacenamiento de imágenes y autenticación de administradores).',
          'Google Fonts y, a futuro, Google Analytics (carga de tipografías y analítica web).',
          'WhatsApp / Meta (canal voluntario de mensajería cuando pulsas el enlace para enviar tu boleta o consultar).',
        ],
      },
      {
        heading: '6. Derechos del usuario (ARCO — Ley N.º 29733)',
        paragraphs: [
          'Como titular de datos personales en Perú, puedes ejercer gratuitamente tus derechos de Acceso, Rectificación, Cancelación, Oposición, Información y Revocación del consentimiento enviando una solicitud a pabloclsa87@gmail.com o acercándote a nuestro mostrador en Huánuco con tu documento de identidad.',
          'Si consideras que tu solicitud no fue atendida adecuadamente, puedes acudir ante la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos (MINJUSDH).',
        ],
      },
      {
        heading: '7. Medidas de seguridad',
        paragraphs: [
          'El sitio funciona bajo cifrado HTTPS, aplica controles de acceso por filas (RLS) en Supabase para impedir modificaciones no autorizadas del catálogo y no solicita ni almacena datos de tarjetas bancarias.',
        ],
      },
    ],
  },
  cookies: {
    id: 'cookies',
    title: 'Política de Cookies',
    shortLabel: 'Política de Cookies',
    subtitle: `Cookies y almacenamiento local · Última actualización: ${LEGAL_ENTITY.lastUpdated}`,
    sections: [
      {
        heading: '1. ¿Qué son las cookies y el almacenamiento local?',
        paragraphs: [
          'Las cookies son pequeños archivos que los sitios web guardan en tu navegador para recordar información entre visitas. De forma similar, el almacenamiento local (localStorage) guarda preferencias directamente en tu dispositivo sin enviarse en cada petición.',
        ],
      },
      {
        heading: '2. Tipos de tecnologías utilizadas en Copias Gela',
        bullets: [
          'Técnicas o necesarias (activas): mantienen tu carrito de compras, productos guardados, tema claro/oscuro, caché del catálogo y el registro de tus consentimientos.',
          'De análisis o medición (previstas a futuro): se prevé habilitar Google Analytics para conocer qué secciones del catálogo resultan más útiles. Solo se activarán según tus preferencias de consentimiento.',
          'De terceros externos: al abrir enlaces hacia WhatsApp o cargar tipografías desde Google Fonts, dichos servicios pueden aplicar sus propias políticas.',
          'Publicitarias: Copias Gela no utiliza cookies publicitarias ni píxeles de seguimiento comercial.',
        ],
      },
    ],
    cookieTable: [
      {
        name: 'copias-gela-theme',
        provider: 'Copias Gela (localStorage)',
        type: 'Técnica / Preferencia',
        purpose: 'Recordar si prefieres modo oscuro o claro.',
        duration: 'Persistente hasta borrar datos',
      },
      {
        name: 'copias-gela-cart-v1* / archived-cart',
        provider: 'Copias Gela (localStorage)',
        type: 'Técnica / Necesaria',
        purpose: 'Conservar los artículos de tu lista y archivados.',
        duration: 'Persistente hasta vaciar o borrar',
      },
      {
        name: 'copias-gela-favorites-v1* / reviews',
        provider: 'Copias Gela (localStorage)',
        type: 'Técnica / Preferencia',
        purpose: 'Guardar productos favoritos y reseñas locales.',
        duration: 'Persistente hasta borrar datos',
      },
      {
        name: 'copias-gela-cookies-consent-v1',
        provider: 'Copias Gela (localStorage)',
        type: 'Técnica / Necesaria',
        purpose: 'Recordar tu elección en el aviso de cookies.',
        duration: 'Persistente hasta borrar datos',
      },
      {
        name: 'copias-gela-tyc-accepted-v1',
        provider: 'Copias Gela (localStorage)',
        type: 'Técnica / Necesaria',
        purpose: 'Recordar que aceptaste los Términos al enviar por WhatsApp.',
        duration: 'Persistente hasta borrar datos',
      },
      {
        name: 'copias-gela-catalog:* / supabase-auth',
        provider: 'Copias Gela / Supabase',
        type: 'Técnica / Necesaria',
        purpose: 'Respaldo local del catálogo y sesión solo de administradores.',
        duration: 'Según sesión / caché local',
      },
      {
        name: '_ga, _ga_* (previstas)',
        provider: 'Google Analytics',
        type: 'Análisis / Medición',
        purpose: 'Medir visitas agregadas al catálogo cuando se habilite.',
        duration: 'Hasta 2 años (al activarse)',
      },
    ],
  },
};

export const COOKIE_BROWSER_GUIDES: LegalSection = {
  heading: '3. Cómo gestionar, bloquear o eliminar cookies en tu navegador',
  paragraphs: [
    'Puedes revisar, bloquear o borrar cookies y el almacenamiento local en cualquier momento desde la configuración de tu navegador:',
  ],
  bullets: [
    'Google Chrome: Configuración → Privacidad y seguridad → Eliminar datos de navegación / Cookies de terceros.',
    'Mozilla Firefox: Ajustes → Privacidad y seguridad → Cookies y datos del sitio → Limpiar datos.',
    'Safari (macOS / iOS): Ajustes → Safari → Privacidad y seguridad / Borrar historial y datos de sitios web.',
    'Microsoft Edge: Configuración → Cookies y permisos del sitio → Administrar y eliminar cookies y datos del sitio.',
  ],
};
