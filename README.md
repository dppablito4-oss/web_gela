# Copias Gela — Tienda Online de Librería y Centro de Fotocopiado

Sitio web de **Copias Gela**, enfocado en la venta de artículos de librería, útiles escolares, oficina y papelería (90%–95%), con sección dedicada a fotocopiado y venta de exámenes de admisión UNHEVAL (5%–10%), carrito con ticket visual SVG para WhatsApp y Panel Admin CMS preparado para Supabase.

## Funcionalidades incluidas

- **Catálogo navegable por categorías:** Cuadernos (A4 y A5), Escritura y marcado, Arte y pintura (APU, témperas, crayones, pinceles), Papelería (papel bond **Report** y **Milenium** en A4, A3 y oficio; cartulinas estándar y de hilo; papel de regalo), Útiles escolares y Artículos de oficina.
- **Variantes de colores y marcas:** selección de colores primarios, secundarios y puntuales (rojo, azul, amarillo, verde, naranja, violeta, negro, blanco, celeste, rosado) y marcas de papel bond (`Report` y `Milenium`), ampliables desde el CMS.
- **Exámenes de admisión UNHEVAL agregables al pedido:** selector por modalidad (Examen General Modalidades I y II, Examen de Modalidades, Quinto Preferencial, CEPREVAL), área/carreras y año (2020 en adelante).
- **Carrito con ticket visual SVG y envío por WhatsApp:**
  - Genera un **ticket visual en SVG** en el navegador (descargable como **PNG** listo para adjuntar en WhatsApp o como **SVG**).
  - Medios de pago permitidos: **Efectivo, Yape y Plin** (sin transferencias ni tarjetas).
  - Recojo en tienda: **Frente a la UNHEVAL, Jirón Monseñor Sardiñas N.º 112**.
- **Panel Admin CMS organizado por categorías (Supabase + respaldo local):** permite agregar, editar o eliminar productos, cargar URLs de imágenes y añadir nuevas variantes de colores o marcas. Funciona inmediatamente en modo local y se sincroniza automáticamente al configurar Supabase.
- **Modo claro y modo oscuro:** se adapta automáticamente a la preferencia del dispositivo (`prefers-color-scheme`) e incluye botón manual.

## Configuración y ejecución local

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Copiar variables de entorno y configurar WhatsApp y Supabase
cp .env.example .env

# 3. Iniciar en desarrollo
npm run dev

# 4. Verificar tipos y compilar para producción
npm run build
```

### Conectar Supabase para el Panel CMS

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Abre el **SQL Editor** y ejecuta el archivo `supabase/schema.sql`.
3. Coloca `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y tu número real en `VITE_WHATSAPP_NUMBER` dentro de `.env`.
4. Reinicia `npm run dev` y el Panel CMS se conectará automáticamente a tu base de datos.

> Las referencias visuales originales permanecen intactas en `DESIGN.md` y `DESING_MDs/DESING_starbuks.md`.
