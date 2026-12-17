# COPIAS GELA

Catálogo de muestra de **Copias Gela**, librería y centro de fotocopiado frente a la UNHEVAL en Huánuco, Perú. Incluye útiles, servicios en mostrador, un configurador de exámenes UNHEVAL y una lista de pedido con ticket descargable. Los precios, fotos y existencias son referenciales.

## Ejecutar en local

```sh
npm ci
npm run dev
```

Para validar tipos y compilar la versión de producción:

```sh
npm run typecheck
npm run build
```

## Publicar en GitHub Pages

El [workflow de GitHub Pages](.github/workflows/pages.yml) compila los pull requests hacia `main` y publica `dist/` cuando los cambios llegan a `main`. También se puede ejecutar manualmente desde **Actions → GitHub Pages** seleccionando `main`.

1. En [Settings → Pages](https://github.com/dppablito4-oss/web_gela/settings/pages), usa **GitHub Actions** como origen. El dominio configurado es `copiasgela.sypablitodp.site`. El workflow toma la ruta base de Pages para que el sitio funcione tanto en un dominio propio como bajo `/web_gela/`.
2. Para habilitar las consultas y los pedidos por WhatsApp, añade `VITE_WHATSAPP_NUMBER` como variable del repositorio en **Settings → Secrets and variables → Actions → Variables**. Usa el número público confirmado por la tienda en formato internacional, solo dígitos. El sitio permite armar una lista y descargar el ticket aunque la variable no esté configurada.
3. Después de integrar los cambios a `main`, comprueba que el job **Publicar en GitHub Pages** termina con éxito y abre la URL que devuelve el entorno `github-pages`.

## Estructura y personalización

- **Marca y datos del local**: [src/config/store.ts](src/config/store.ts) y [src/data/storefront.ts](src/data/storefront.ts). Los SVG de [assest/](assest/) incluyen el logo a color de la cabecera, las variantes monocromáticas del pie y el icono de pestaña.
- **Catálogo de muestra**: [src/data/demoCatalog.ts](src/data/demoCatalog.ts) y fotos locales en `public/images/`.
- **Categorías y servicios**: [src/data/categories.ts](src/data/categories.ts) y [src/data/services.ts](src/data/services.ts).
- **Sistema visual y tokens**: [src/styles/tokens.css](src/styles/tokens.css), [src/styles/global.css](src/styles/global.css) y [DESIGN.md](DESIGN.md).
- **Integración Supabase (opcional)**: La capa de servicio y esquema se mantienen en [src/services/catalogService.ts](src/services/catalogService.ts) y [supabase/schema.sql](supabase/schema.sql).
