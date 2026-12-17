# Guía de trabajo para Copias Gela

Copias Gela es una librería y centro de fotocopiado de Huánuco, Perú. La web hoy permite explorar un catálogo de muestra de útiles escolares, papelería y artículos de oficina. La visión propuesta es convertirla en un catálogo confiable que el negocio pueda mantener y desde el cual sus clientes puedan consultar disponibilidad, conocer los servicios de fotocopiado y coordinar pedidos por WhatsApp para recoger en tienda.

## Ejecutar el proyecto

La aplicación usa React, TypeScript y Vite, con CSS global y variables de diseño. npm gestiona las dependencias y la compilación se genera en `dist/`.

```sh
npm ci
npm run dev
```

- `npm run typecheck` ejecuta la comprobación de TypeScript.
- `npm run build` comprueba TypeScript y genera la compilación de producción.
- `npm run preview` sirve el resultado local de `npm run build`.

El catálogo de muestra funciona sin variables de entorno. Para probar las integraciones, consulta [`.env.example`](.env.example) y configura los valores en `.env.local`. El cliente de Supabase requiere `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Los enlaces de consulta y pedido por WhatsApp se habilitan con `VITE_WHATSAPP_NUMBER` según [`src/config/store.ts`](src/config/store.ts).

GitHub Actions compila los pull requests hacia `main` y publica desde `main` en GitHub Pages. Los pasos y las variables de despliegue están en el [README](README.md#publicar-en-github-pages).

## Cómo está organizado

| Área | Ubicación | Responsabilidad |
| --- | --- | --- |
| Entrada y composición | [`index.html`](index.html), [`src/main.tsx`](src/main.tsx), [`src/App.tsx`](src/App.tsx) | Metadatos, arranque de React, secciones públicas y estado de filtros y ficha de producto. |
| Interfaz | [`src/components/`](src/components/) | Portada, navegación, tarjetas, ficha, filtros, carrito, servicios y pie de página. También contiene el componente de CMS pendiente de conectar. |
| Catálogo visible y marca | [`src/data/demoCatalog.ts`](src/data/demoCatalog.ts), [`src/data/categories.ts`](src/data/categories.ts), [`src/data/storefront.ts`](src/data/storefront.ts) | Productos y precios referenciales, categorías, nombre visible, ciudad y categorías destacadas. |
| Modelo y reglas del catálogo | [`src/types/product.ts`](src/types/product.ts), [`src/utils/filterProducts.ts`](src/utils/filterProducts.ts), [`src/utils/formatPrice.ts`](src/utils/formatPrice.ts) | Tipos compartidos, búsqueda sin distinción de tildes, filtros, orden y formato de precios en soles. |
| Identidad visual y tema | [`src/styles/tokens.css`](src/styles/tokens.css), [`src/styles/global.css`](src/styles/global.css), [`src/hooks/useTheme.ts`](src/hooks/useTheme.ts), [`public/`](public/) | Colores y superficies de ambos temas, estilos adaptables, preferencia de tema, logo y fotografías. |
| Persistencia del catálogo | [`src/services/catalogService.ts`](src/services/catalogService.ts), [`src/lib/supabase.ts`](src/lib/supabase.ts), [`supabase/schema.sql`](supabase/schema.sql) | Lectura y edición de productos, conversión entre filas y `Product`, respaldo local y políticas de acceso. |
| Operación de tienda | [`src/config/store.ts`](src/config/store.ts), [`src/data/services.ts`](src/data/services.ts), [`src/data/variants.ts`](src/data/variants.ts), [`src/utils/ticketSvg.ts`](src/utils/ticketSvg.ts) | Contacto, recojo, medios de pago, fotocopiado, exámenes UNHEVAL, opciones de producto y ticket para WhatsApp. |

### Flujo actual

- `App.tsx` lee `DEMO_PRODUCTS` para el catálogo, los destacados y las fichas. Conecta la búsqueda, los filtros, el orden, los favoritos guardados en el navegador y el selector de tema.
- La ficha y `ServicesSection` agregan artículos a `CartDrawer`. El carrito genera un ticket descargable y puede abrir una consulta por WhatsApp si el contacto está configurado. La tienda confirma los precios, la disponibilidad y el recojo. `AdminCmsModal` está pendiente de conectar.
- `catalogService.ts` conserva su propio flujo de datos. En modo local lee `localStorage` y usa [`src/data/products.ts`](src/data/products.ts) como base. En modo Supabase carga los productos remotos, guarda una copia en el navegador y puede recurrir a ella ante errores de lectura. Cambiar este servicio o configurar Supabase todavía requiere integrar su fuente con `App.tsx` para que surta efecto en la tienda pública.

## Criterios para contribuir

- **Diseño frontend.** Parte de los componentes activos y de los tokens de Copias Gela. [`DESIGN.md`](DESIGN.md) y [`DESING_MDs/`](DESING_MDs/) contienen referencias externas de diseño. Para un rediseño, define primero qué necesita hacer el cliente y elige una dirección visual propia de la librería. Si el entorno dispone de `frontend-design` o `design-taste-frontend`, úsalas como guías de diseño y revisión.
- **Contenido y recursos.** Usa español claro para Perú, precios con `formatPrice` y fotografías reales del catálogo a medida que estén disponibles. Marca los precios de muestra como referenciales. Conserva el texto alternativo útil de las fotos de productos y usa `import.meta.env.BASE_URL` al construir rutas a recursos de `public/` desde React.
- **Datos compartidos.** Reutiliza `Product`, `CategoryId` y los componentes de precio e imagen para mantener coherencia entre tarjetas y fichas. Si cambias campos persistidos o identificadores de categorías, revisa su correspondencia en los datos locales, el servicio y el esquema SQL.
- **Acceso al CMS.** El esquema versionado permite la lectura pública del catálogo y reserva la escritura de productos a usuarios autenticados, no anónimos, con `app_metadata.copias_gela_admin = true`. Mantén ese control en las políticas de la base de datos. Usa únicamente configuración pública del cliente en variables `VITE_*` y conserva las claves privilegiadas fuera del frontend y de Git.
- **Validación.** Usa `npm run build` para comprobar cambios de código. Para cambios visuales, revisa móvil y escritorio, ambos temas y la navegación por teclado. En el catálogo, prueba búsqueda con y sin tildes, filtros combinados, resultados vacíos y que cerrar la ficha con Escape devuelva el foco. Al conectar Supabase o pedidos, prueba en un entorno de desarrollo con datos y contactos de prueba.

## Visión a futuro

La siguiente secuencia es una propuesta de evolución. La prioridad es que la información y el flujo de atención correspondan a lo que el negocio pueda operar.

1. **Preparar el catálogo real.** Reunir precios vigentes, disponibilidad, fotos, unidades de venta y variantes. Confirmar con la tienda sus horarios, ubicación, servicios y condiciones de recojo antes de publicar esos datos.
2. **Conectar catálogo y CMS.** Usar el mismo origen de productos para el listado, los destacados y la ficha. Conservar un modo de demostración y diseñar los estados de carga, catálogo vacío y error. Validar en un proyecto de prueba que la lectura pública funcione y que solo el personal autorizado pueda editar.
3. **Habilitar pedidos para recojo.** Integrar las variantes de la ficha con el carrito y reutilizar el ticket y el enlace a WhatsApp. Mostrar claramente los datos del recojo y los medios de pago confirmados por la tienda. Explicar en la web cómo confirma el negocio un pedido recibido por WhatsApp.
4. **Incorporar los servicios.** Publicar las opciones de fotocopiado y, una vez confirmados sus precios y alcance, integrar los exámenes UNHEVAL. Definir con el negocio qué servicios requieren una cotización y cuáles pueden sumarse al carrito.
5. **Preparar la publicación y el mantenimiento.** Documentar el despliegue cuando se elija el alojamiento, actualizar los metadatos para el catálogo real y cubrir con pruebas los flujos de catálogo, permisos y pedidos a medida que se habiliten.

Actualiza esta guía cuando cambien el origen del catálogo, los comandos de trabajo, los permisos de edición o el flujo público de pedidos. El [`README.md`](README.md) sirve como punto de entrada para ejecutar y personalizar la tienda.
