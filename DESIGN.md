# Sistema de diseño — COPIAS GELA

## 1. Dirección visual

- **Identidad**: Papelería editorial universitaria de Huánuco. Comunica desde el primer vistazo que Copias Gela ofrece útiles escolares/oficina, fotocopias/espiralados y exámenes de admisión UNHEVAL frente a la universidad, con pedido para recoger en mostrador.
- **Tema por defecto y alternancia**: **Editorial Claro** (`:root`) es el tema predeterminado para lectura luminosa de librería/papelería; el usuario puede cambiar manualmente a **Dark Mode** (`:root[data-theme="dark"]`) desde la cabecera con persistencia en `localStorage`.
- **Motivo reconocible**: Contraste entre la hoja clara de catálogo (`#F7F8F6` / `#FFFFFF`), el **Carmín Gela** (`#A82032`) extraído del logotipo oficial (`assets/logo-gela.svg` y `public/favicon.svg`) y la banda oscura de mostrador en **tinta petróleo** (`#102B2F`) donde apoya el configurador de exámenes UNHEVAL como hoja impresa.

## 2. Paleta de color (claro y oscuro)

| Rol | Claro (por defecto) | Oscuro | Uso |
|---|---|---|---|
| Fondo página (`--page`) | `#F7F8F6` | `#0B0B0C` | Lienzo base |
| Superficie (`--surface`) | `#FFFFFF` | `#121215` | Tarjetas, cabecera, hoja de exámenes |
| Superficie elevada (`--surface-raised`) | `#FFFFFF` | `#16161A` | Drawers, barras flotantes, buscador |
| Superficie tenue (`--surface-quiet`) | `#EEF1EF` | `#1A1A1F` | Controles secundarios, fondos de imagen |
| Tinta principal (`--ink`) | `#0F2A2E` | `#EDEDED` | Títulos y texto principal |
| Tinta secundaria (`--muted`) | `#3E5053` | `#B4B4BE` | Descripciones, subtítulos, etiquetas |
| Tinta sutil (`--subtle`) | `#4B5D60` | `#9A9AA6` | Precios tachados, notas legales |
| Bordes de control (`--control-border`) | `#637578` | `rgb(255 255 255 / 36%)` | Controles, chips e inputs (`>= 3:1`) |
| Acento carmín (`--accent-fill`) | `#A82032` | `#C8233A` | Acción primaria, insignia de pedido, oferta |
| Acento texto (`--accent-text`) | `#991B2B` | `#FF758A` | Enlaces activos, montos destacados |
| Estrellas (`--star-fill`) | `#9A5B00` | `#FF758A` | Calificación con estrellas (`>= 3:1`) |
| Banda mostrador (`--counter-bg`) | `#102B2F` | `#0F0F12` | Sección `#servicios` |
| Acento mostrador (`--counter-accent`) | `#FFD35B` | `#FF758A` | Detalles de contraste y foco en `#servicios` |

Todos los pares de texto (`>= 4.5:1`) y controles gráficos (`>= 3.0:1`) están verificados contra WCAG AA en ambos temas.

## 3. Tipografía

- **Display (`--font-display`)**: `Bricolage Grotesque` (pesos `500`, `600`, `700`) para `h1`, `h2`, `h3` y marca.
- **Cuerpo e interfaz (`--font-body`)**: `Plus Jakarta Sans` (pesos `400`, `500`, `600`, `700`, `800`) para navegación, formularios, fichas y botones.
- **Números tabulares**: `font-variant-numeric: tabular-nums` en precios, conteo de pedido, años y montos del ticket.

## 4. Arquitectura CSS modular, geometría y movimiento

- **Arquitectura CSS modular (`src/styles/`)**:
  - `tokens.css`: paleta semántica clara/oscura, sombras, z-index, tipografía y radios.
  - `base.css`: reset, contenedor, botones, inputs, rating, `LikeButton`, `Reveal` y shimmer GPU sin gradientes animados.
  - `layout.css`: cabecera fija, buscador autocomplete, Hero editorial full-bleed, banda UNHEVAL, FAQ, visita, franja de estadísticas, pie de página, acciones flotantes y barra móvil inferior.
  - `catalog.css`: carrusel de destacados, encabezados, píldoras de categoría, sidebar/drawer de filtros facetados y grilla uniforme de productos.
  - `pdp.css`: página de detalle de producto (`pdp-grid`, galería con miniaturas laterales, variantes, reseñas y barra fija móvil).
  - `cart.css`: drawer lateral del pedido con gestos táctiles (`SwipeableCartItem`), calculadora de boleta y vista previa de ticket SVG/PNG.
  - `legal.css`: aviso flotante de cookies, visor de documentos legales (`#terminos`, `#privacidad`, `#cookies`) y diálogo de aceptación previa para WhatsApp.
  - `cms.css`: estilos del panel administrativo `/#admin`, cargados de forma diferida (`lazy`).
- **Contenedor**: `max-width: 1200px`, márgenes laterales `clamp(16px, 4vw, 40px)`.
- **Escala de radios**: `6px` (`--radius-sm`), `12px` (`--radius-md`), `20px` (`--radius-lg`), `999px` (`--radius-pill`).
- **Hero full-bleed**: fotografía de borde a borde (`100%` ancho) con velo oscuro de contraste y columna editorial centrada de `720px` máximo (sin `SplitText`, `ShapeGrid` ni `Magnet` para evitar sobrecarga de JS/DOM).
- **Grilla uniforme de catálogo**: tarjetas `4:5` en altura homogénea con imagen contextual al hover, calificación en estrellas, swatches interactivos y agregado rápido; `4` columnas (`>= 1080px`), `3` columnas (`768–1079px`) y `2` columnas (`<= 767px`).
- **Página de detalle de producto (PDP)**: galería `4:5` con miniaturas laterales (`76px`), selector de presentación/tamaño y color, tabla de especificaciones y reseñas guardadas en navegador.
- **Animaciones ligeras**: `CountUp` nativo (`1.5s` con `IntersectionObserver`) para cifras del catálogo y exámenes UNHEVAL, transiciones CSS basadas en `transform` y `opacity`, y desactivación automática bajo `@media (prefers-reduced-motion: reduce)`.
- **Accesibilidad y scroll-lock**: objetivos táctiles `>= 44px`, `:focus-visible` de `3px solid var(--focus)`, focus trap + bloqueo de scroll (`src/utils/scrollLock.ts`) en drawers de carrito y filtros, y retorno confiable del foco al cerrar con `Escape`.

## 5. Perfil Dark Mode (tema alternativo)

- **Lienzo y tinta**: fondo `#0B0B0C` (`--page`), superficies elevadas `#121215` / `#16161A` / `#1A1A1F`, texto `#EDEDED` (`--ink`) y secundario `#B4B4BE` (`--muted`).
- **Acento único**: Carmín Gela (`#C8233A` en controles primarios con texto `#FFFFFF`, `#FF758A` para texto interactivo, foco y estrellas).
- **Bordes y glows**: bordes de `1px` (`rgb(255 255 255 / 10%)` estructural, `rgb(255 255 255 / 36%)` en controles) y glows contenidos (`--glow-primary`, `--glow-surface`, `--glow-pdp-thumb`) aplicados solo en elementos clave.
