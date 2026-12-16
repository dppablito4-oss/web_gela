# COPIAS GELA

Sitio web y catálogo de pedido para **COPIAS GELA** (Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112, Huánuco, Perú). Incluye útiles escolares, papelería, artículos de oficina, servicios en mostrador (fotocopias, espiralados y anillados), configurador de exámenes de admisión UNHEVAL (2020–2026) y generador de ticket visual SVG/PNG para enviar pedidos por WhatsApp.

## Ejecutar en local

```sh
npm install
npm run dev
```

Para validar tipos y compilar la versión de producción:

```sh
npm run typecheck
npm run build
```

## Estructura y personalización

- **Marca y datos del local**: [src/config/store.ts](src/config/store.ts) y [src/data/storefront.ts](src/data/storefront.ts). El logotipo vectorial está en [public/copias-gela.svg](public/copias-gela.svg).
- **Catálogo de muestra**: [src/data/demoCatalog.ts](src/data/demoCatalog.ts) y fotos locales en `public/images/`.
- **Categorías y servicios**: [src/data/categories.ts](src/data/categories.ts) y [src/data/services.ts](src/data/services.ts).
- **Sistema visual y tokens**: [src/styles/tokens.css](src/styles/tokens.css), [src/styles/global.css](src/styles/global.css) y [DESIGN.md](DESIGN.md).
- **Integración Supabase (opcional)**: La capa de servicio y esquema se mantienen en [src/services/catalogService.ts](src/services/catalogService.ts) y [supabase/schema.sql](supabase/schema.sql).
