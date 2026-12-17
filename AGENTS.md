# Guía de trabajo para Copias Gela

Copias Gela es una librería y centro de fotocopiado de Huánuco, Perú. La web permite explorar el catálogo de útiles escolares, papelería y artículos de oficina, consultar servicios de fotocopiado y exámenes UNHEVAL, y coordinar pedidos por WhatsApp para recoger en tienda.

## Ejecutar el proyecto

La aplicación usa React, TypeScript y Vite, con CSS modular y tokens semánticos. npm gestiona las dependencias y la compilación se genera en `dist/`.

```sh
npm ci
npm run dev
```

- `npm test` ejecuta las pruebas unitarias con Vitest.
- `npm run typecheck` ejecuta la comprobación de TypeScript.
- `npm run build` comprueba TypeScript y genera la compilación de producción.
- `npm run preview` sirve el resultado local de `npm run build`.

El catálogo de muestra funciona sin variables de entorno. [`src/config/store.ts`](src/config/store.ts) define un número de WhatsApp predeterminado (`DEFAULT_WHATSAPP_NUMBER`) que puede sobrescribirse con `VITE_WHATSAPP_NUMBER` según [`.env.example`](.env.example). El cliente de Supabase requiere `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` configurados en `.env.local`.

GitHub Actions ejecuta `npm test && npm run typecheck`, compila los pull requests hacia `main` y publica desde `main` en GitHub Pages. Los pasos y las variables de despliegue están en el [README](README.md#publicar-en-github-pages).

## Cómo está organizado

| Área | Ubicación | Responsabilidad |
| --- | --- | --- |
| Entrada y composición | [`index.html`](index.html), [`src/main.tsx`](src/main.tsx), [`src/App.tsx`](src/App.tsx) | Metadatos, arranque de React, secciones públicas y estado de filtros y ficha de producto. |
| Interfaz | [`src/components/`](src/components/) | Portada, navegación, tarjetas, ficha PDP, filtros, carrito, servicios, pie de página, modales legales/cookies y panel de administración. |
| Catálogo de muestra y marca | [`src/data/demoCatalog.ts`](src/data/demoCatalog.ts), [`src/data/categories.ts`](src/data/categories.ts), [`src/data/storefront.ts`](src/data/storefront.ts), [`src/data/legalDocuments.ts`](src/data/legalDocuments.ts) | Productos de demostración, categorías, nombre visible, ciudad y textos legales (TyC, privacidad y cookies). |
| Modelo y reglas del catálogo | [`src/types/product.ts`](src/types/product.ts), [`src/utils/filterProducts.ts`](src/utils/filterProducts.ts), [`src/utils/formatPrice.ts`](src/utils/formatPrice.ts) | Tipos compartidos, búsqueda sin distinción de tildes, filtros, orden y formato de precios en soles. |
| Identidad visual y CSS modular | [`src/styles/tokens.css`](src/styles/tokens.css), [`src/styles/base.css`](src/styles/base.css), [`src/styles/layout.css`](src/styles/layout.css), [`src/styles/catalog.css`](src/styles/catalog.css), [`src/styles/pdp.css`](src/styles/pdp.css), [`src/styles/cart.css`](src/styles/cart.css), [`src/styles/legal.css`](src/styles/legal.css), [`src/styles/cms.css`](src/styles/cms.css), [`src/hooks/useTheme.ts`](src/hooks/useTheme.ts), [`public/`](public/), [`assets/`](assets/) | Tema Editorial Claro por defecto y Dark Mode opcional, estilos modulares, logo y fotografías. |
| Persistencia e imágenes | [`src/services/catalogService.ts`](src/services/catalogService.ts), [`src/services/imageStorageService.ts`](src/services/imageStorageService.ts), [`src/utils/compressImage.ts`](src/utils/compressImage.ts), [`src/lib/supabase.ts`](src/lib/supabase.ts), [`supabase/schema.sql`](supabase/schema.sql) | Lectura y edición de productos, compresión/limpieza de fotos en Storage, respaldo local y políticas RLS. |
| Operación de tienda | [`src/config/store.ts`](src/config/store.ts), [`src/data/services.ts`](src/data/services.ts), [`src/data/variants.ts`](src/data/variants.ts), [`src/utils/ticketSvg.ts`](src/utils/ticketSvg.ts) | Contacto, recojo, medios de pago, fotocopiado, exámenes UNHEVAL, opciones de producto y ticket para WhatsApp. |

### Flujo actual

- `App.tsx` usa [`useCatalog`](src/hooks/useCatalog.ts) para alimentar el listado, los destacados, la búsqueda y las fichas desde Supabase. Sin configuración de Supabase, usa `DEMO_PRODUCTS`. Si falla la lectura remota, puede mostrar una copia guardada de ese proyecto en el navegador.
- El panel de administración se abre en `/#admin`. Las ediciones confirmadas por Supabase actualizan el mismo catálogo que ve la tienda. La edición está disponible para administradores con una conexión activa al catálogo.
- La ficha y `ServicesSection` agregan artículos a `CartDrawer`. El carrito genera un ticket descargable y arma mensajes de pedido/consulta por WhatsApp; antes de abrir WhatsApp por primera vez, `TermsGateModal` solicita aceptar TyC y Privacidad (`#terminos`, `#privacidad`, `#cookies` mediante `LegalModal`), y `CookieBanner` registra la preferencia de cookies/almacenamiento local. La tienda confirma los precios, la disponibilidad y el recojo.

## Criterios para contribuir

- **Diseño frontend.** Parte de los componentes activos, los módulos CSS y [`DESIGN.md`](DESIGN.md). Conserva todos los colores dentro de [`src/styles/tokens.css`](src/styles/tokens.css) y respeta los objetivos táctiles `>= 44px` y el contraste WCAG AA en ambos temas.
- **Contenido y recursos.** Usa español claro para Perú, precios con `formatPrice` y fotografías reales del catálogo a medida que estén disponibles. Marca los precios de muestra como referenciales. Conserva el texto alternativo útil de las fotos de productos y usa `import.meta.env.BASE_URL` al construir rutas a recursos de `public/` desde React.
- **Datos compartidos.** Reutiliza `Product`, `CategoryId` y los componentes de precio e imagen para mantener coherencia entre tarjetas y fichas. Si cambias campos persistidos o identificadores de categorías, revisa su correspondencia en los datos locales, el servicio y el esquema SQL.
- **Acceso al CMS.** El esquema versionado permite la lectura pública del catálogo y reserva la escritura de productos e imágenes a usuarios autenticados, no anónimos, con `app_metadata.copias_gela_admin = true`. Mantén ese control en las políticas explícitas de la base de datos. Usa únicamente configuración pública del cliente en variables `VITE_*` y conserva las claves privilegiadas fuera del frontend y de Git.
- **Validación.** Usa `npm test && npm run typecheck && npm run build` para comprobar cambios de código. Para cambios visuales, revisa móvil y escritorio, ambos temas y la navegación por teclado. En el catálogo, prueba búsqueda con y sin tildes, filtros combinados, resultados vacíos y que cerrar fichas o drawers con Escape devuelva el foco. Al conectar Supabase o pedidos, prueba en un entorno de desarrollo con datos y contactos de prueba.

Actualiza esta guía cuando cambien el origen del catálogo, los comandos de trabajo, los permisos de edición o el flujo público de pedidos. El [`README.md`](README.md) sirve como punto de entrada para ejecutar y personalizar la tienda.
