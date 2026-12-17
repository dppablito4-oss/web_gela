# Sistema de diseño — COPIAS GELA

## 1. Dirección visual

- **Identidad**: Papelería editorial universitaria de Huánuco. Comunica desde el primer vistazo que Copias Gela ofrece útiles escolares/oficina, fotocopias/espiralados y exámenes de admisión UNHEVAL frente a la universidad, con pedido para recoger en mostrador.
- **Motivo reconocible**: Contraste entre la hoja clara de catálogo (`#F7F8F6` / `#FFFFFF`), el **Carmín Gela** (`#A82032`) extraído del logotipo oficial (`public/copias-gela.svg`) y la banda oscura de mostrador en **tinta petróleo** (`#102B2F`) donde apoya el configurador de exámenes UNHEVAL como hoja impresa.

## 2. Paleta de color (claro y oscuro)

| Rol | Claro | Oscuro | Uso |
|---|---|---|---|
| Fondo página (`--page`) | `#F7F8F6` | `#111618` | Lienzo base |
| Superficie (`--surface`) | `#FFFFFF` | `#181F22` | Tarjetas, cabecera, hoja de exámenes |
| Superficie tenue (`--surface-quiet`) | `#EEF1EF` | `#232D31` | Controles secundarios, fondos de imagen |
| Tinta principal (`--ink`) | `#0F2A2E` | `#F1F4F3` | Títulos y texto principal |
| Tinta secundaria (`--muted`) | `#45595C` | `#B8C5C7` | Descripciones, subtítulos, etiquetas |
| Tinta sutil (`--subtle`) | `#516366` | `#9EB0B3` | Precios tachados, notas legales |
| Acento carmín (`--accent-fill`) | `#A82032` | `#C92A3F` | Acción primaria, insignia de pedido, oferta |
| Acento texto (`--accent-text`) | `#991B2B` | `#FF95A2` | Enlaces activos, montos destacados |
| Banda mostrador (`--counter-bg`) | `#102B2F` | `#152226` | Sección `#servicios` |
| Dorado mostrador (`--counter-accent`) | `#FFD35B` | `#FFD35B` | Detalles de contraste y foco en banda oscura |

Todos los pares de texto/superficie cumplen WCAG AA (`>= 4.5:1`).

## 3. Tipografía

- **Display (`--font-display`)**: `Bricolage Grotesque` (pesos `500`, `600`, `700`) para `h1`, `h2`, `h3` y marca.
- **Cuerpo e interfaz (`--font-body`)**: `Plus Jakarta Sans` (pesos `400`, `500`, `600`, `700`, `800`) para navegación, formularios, fichas y botones.
- **Números tabulares**: `font-variant-numeric: tabular-nums` en precios, conteo de pedido, años y montos del ticket.

## 4. Geometría, layout y movimiento

- **Contenedor**: `max-width: 1200px`, márgenes laterales `clamp(16px, 4vw, 40px)`.
- **Escala de radios**: `6px` (`--radius-sm`), `12px` (`--radius-md`), `20px` (`--radius-lg`), `999px` (`--radius-pill`).
- **Hero full-bleed**: fotografía de borde a borde (`100%` ancho, sin márgenes laterales) con velo de contraste oscuro, `ShapeGrid` sutil en fondo y columna de texto centrada de `720px` máximo (`SplitText` letra por letra + CTA magnético).
- **Grilla de catálogo**: tarjetas `4:5` con segunda imagen contextual al hacer hover, calificación en estrellas y botón de agregado rápido; `4` columnas (`>= 1080px`), `3` columnas (`768–1079px`) y `2` columnas (`<= 768px`).
- **Página de detalle de producto (PDP)**: galería con miniaturas a la izquierda (`76px`), visor `4:5`, selector de tamaño/formato, CTA magnético, tabla de especificaciones y sección de reseñas a la derecha.
- **Componentes React Bits y microinteracciones**: `SplitText` letra por letra en titular del Hero, `ShapeGrid` sutil detrás del Hero, `Magnet` (`80px` radio, `10px` máx. desplazamiento) en acciones principales, `CountUp` (`1.5s`) en cifras reales del catálogo/UNHEVAL, elevación `-2px` en botones y escala `1.02` en tarjetas (`200ms ease-out`).
- **Accesibilidad y movimiento**: objetivos táctiles `>= 44px`, `:focus-visible` de `3px solid var(--focus)`, focus trap completo en `<CartDrawer />`, y animaciones pausadas/desactivadas automáticamente bajo `@media (prefers-reduced-motion: reduce)`.

## 5. Perfil Premium Dark Mode (tema por defecto)

- **Lienzo y tinta**: fondo `#0B0B0C` (`--page`), superficies elevadas `#121215` / `#16161A` / `#1A1A1F`, texto `#EDEDED` (`--ink`) y texto secundario `#A1A1AA`.
- **Acento único**: Carmín Gela (`#D92B43` en controles primarios con texto `#FFFFFF`, `#FF6B81` para texto, foco y estrellas).
- **Bordes y glows**: bordes sutiles de `1px` (`rgba(255, 255, 255, 0.09)` / `0.16`) y glows suaves (`--glow-primary`, `--glow-surface`) aplicados únicamente en elementos clave (`.button-primary`, `.exam-sheet`, `.cart-badge.is-active` y `.pdp-thumb.is-active`).



