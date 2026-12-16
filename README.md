# Librería de Huánuco

Tienda de muestra para explorar útiles escolares, papelería y artículos de oficina. Incluye categorías, una selección de los más vendidos, búsqueda, filtros, fichas de producto y tema claro u oscuro.

## Ejecutar en local

```sh
npm install
npm run dev
```

Vite indica el enlace local en la terminal. Para verificar TypeScript y crear la compilación de producción, ejecuta `npm run build`.

## Personalizar la tienda

- Cambia el nombre provisional y la ciudad en [src/data/storefront.ts](src/data/storefront.ts). Actualiza también el título y la descripción en [index.html](index.html).
- Sustituye los productos, precios y destacados de muestra en [src/data/demoCatalog.ts](src/data/demoCatalog.ts). Las fotos de muestra están en [public/images](public/images).
- Actualiza las categorías en [src/data/categories.ts](src/data/categories.ts) y la paleta en [src/styles/tokens.css](src/styles/tokens.css).
- El catálogo público usa datos de muestra. La integración existente con Supabase y su esquema se conservan en [src/services/catalogService.ts](src/services/catalogService.ts) y [supabase/schema.sql](supabase/schema.sql) para una futura conexión del catálogo real.
