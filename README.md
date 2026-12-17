# COPIAS GELA

Catálogo de **Copias Gela**, librería y centro de fotocopiado frente a la UNHEVAL en Huánuco, Perú. Incluye útiles escolares y de oficina, servicios en mostrador, un configurador de exámenes UNHEVAL y una lista de pedido con ticket descargable. Los precios y existencias sin conexión en vivo son referenciales.

## Ejecutar en local

```sh
npm ci
npm run dev
```

Para ejecutar las pruebas unitarias, validar tipos y compilar la versión de producción:

```sh
npm test
npm run typecheck
npm run build
```

## Publicar en GitHub Pages

El [workflow de GitHub Pages](.github/workflows/pages.yml) ejecuta pruebas y verificación de tipos, compila los pull requests hacia `main` y publica `dist/` cuando los cambios llegan a `main`. También se puede ejecutar manualmente desde **Actions → GitHub Pages** seleccionando `main`.

1. En [Settings → Pages](https://github.com/dppablito4-oss/web_gela/settings/pages), usa **GitHub Actions** como origen. El dominio configurado es `copiasgela.sypablitodp.site`. El workflow toma la ruta base de Pages para que el sitio funcione tanto en un dominio propio como bajo `/web_gela/`.
2. El sitio incluye un número predeterminado en [`src/config/store.ts`](src/config/store.ts) (`DEFAULT_WHATSAPP_NUMBER`). Si deseas cambiarlo en despliegue sin tocar código, define `VITE_WHATSAPP_NUMBER` en **Settings → Secrets and variables → Actions → Variables** en formato internacional, solo dígitos. El sitio también permite armar una lista y descargar el ticket en PNG/SVG.
3. Para conectar el catálogo en producción, añade también `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` como variables del repositorio. Usa la clave publicable o la clave `anon` del proyecto.
4. Después de integrar los cambios a `main`, comprueba que el job **Publicar en GitHub Pages** termina con éxito y abre la URL que devuelve el entorno `github-pages`.

## Administrar el catálogo

Abre [copiasgela.sypablitodp.site/#admin](https://copiasgela.sypablitodp.site/#admin) e inicia sesión con una cuenta de Supabase Auth autorizada. La cuenta debe tener `app_metadata.copias_gela_admin = true` y no ser anónima (`is_anonymous !== true`). En desarrollo, usa `/#admin` en la URL que muestra Vite.

La tienda y el panel usan la misma tabla `copias_gela_products` y el bucket público `product-images`. Al guardar un cambio, el catálogo de esa sesión se actualiza y las fotos se optimizan automáticamente en el navegador antes de subirlas. Si la conexión falla, la tienda puede mostrar la última copia guardada en el navegador y el panel pausa la edición hasta recuperar la conexión. Sin configuración de Supabase, la tienda muestra el catálogo de muestra.

## Estructura y personalización

- **Marca y datos del local**: [src/config/store.ts](src/config/store.ts) y [src/data/storefront.ts](src/data/storefront.ts). Los SVG de [assets/](assets/) y [public/favicon.svg](public/favicon.svg) incluyen el logo a color de la cabecera, las variantes monocromáticas del pie y el icono de pestaña.
- **Catálogo de muestra**: [src/data/demoCatalog.ts](src/data/demoCatalog.ts) y fotos locales en `public/images/`.
- **Categorías y servicios**: [src/data/categories.ts](src/data/categories.ts) y [src/data/services.ts](src/data/services.ts).
- **Sistema visual y CSS modular**: [src/styles/tokens.css](src/styles/tokens.css), [src/styles/base.css](src/styles/base.css), [src/styles/layout.css](src/styles/layout.css), [src/styles/catalog.css](src/styles/catalog.css), [src/styles/pdp.css](src/styles/pdp.css), [src/styles/cart.css](src/styles/cart.css), [src/styles/legal.css](src/styles/legal.css), [src/styles/cms.css](src/styles/cms.css) y [DESIGN.md](DESIGN.md).
- **Integración Supabase**: La lectura y escritura están en [src/services/catalogService.ts](src/services/catalogService.ts), el almacenamiento de imágenes en [src/services/imageStorageService.ts](src/services/imageStorageService.ts) y las políticas de acceso en [supabase/schema.sql](supabase/schema.sql).
