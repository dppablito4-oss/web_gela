# Copias Gela — Tienda Online de Librería y Centro de Fotocopiado

Base técnica del sitio web de **Copias Gela**, enfocada en la presentación clara y cálida de artículos de librería, útiles escolares, oficina y papelería (90%–95%), junto con una sección dedicada a servicios de fotocopiado y venta de exámenes de admisión UNHEVAL (5%–10%).

## Características de esta primera versión

- **Catálogo navegable separado de la interfaz** (`src/data/products.ts` y `src/data/categories.ts`) con 21 productos de ejemplo en 6 categorías: Cuadernos, Escritura y marcado, Arte y pintura, Papelería, Útiles escolares y Artículos de oficina.
- **Búsqueda y filtros combinables:** búsqueda tolerante a tildes, filtro por categoría en píldoras con contador, rango de precio, solo disponibles y ordenamiento.
- **Ficha de producto accesible:** modal con trampa de foco, cierre con tecla `Escape` y restauración de foco al cerrar.
- **Imágenes resilientes:** el componente `ProductImage` muestra un respaldo visual limpio si una imagen no carga.
- **Modo claro y modo oscuro automático:** respeta la preferencia del dispositivo (`prefers-color-scheme`) e incluye selector manual con persistencia local.
- **Sección de servicios y material académico:** fotocopias B/N y a color, espiralados y anillados (aclarando que no se realiza impresión digital ni escaneo) y exámenes de admisión UNHEVAL desde 2020 por áreas, carreras y modalidades.
- **Sin dependencias de UI innecesarias:** construido con React, TypeScript, Vite y CSS nativo con tokens de diseño (`src/styles/tokens.css`).

## Cómo ejecutar el proyecto localmente

Requisitos: **Node.js 18+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar el servidor de desarrollo
npm run dev

# 3. Verificar tipos y compilar para producción
npm run build

# 4. Previsualizar la compilación de producción
npm run preview
```

## Estructura principal

```text
src/
├── components/   # Componentes reutilizables (Header, Hero, CategoryPills, FilterBar, ProductGrid, ProductCard, ProductModal, ServicesSection, Footer)
├── data/         # Catálogo de productos, categorías y datos de servicios/UNHEVAL
├── hooks/        # Hook de tema claro/oscuro (useTheme)
├── styles/       # Tokens de diseño (tokens.css) y estilos responsivos (global.css)
├── types/        # Interfaces de TypeScript
└── utils/        # Formato de moneda (S/) y lógica pura de filtrado/ordenamiento
```

> Las referencias visuales originales se mantienen intactas en `DESIGN.md` y `DESING_MDs/DESING_starbuks.md`.
