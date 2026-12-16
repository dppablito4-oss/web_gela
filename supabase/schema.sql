-- Esquema SQL para el Panel Admin CMS de Copias Gela en Supabase
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

create table if not exists public.categories (
  id text primary key,
  label text not null,
  short_label text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null references public.categories(id) on update cascade,
  brand text not null default 'Varias marcas',
  price numeric(10, 2) not null check (price >= 0),
  unit text not null default 'Unidad',
  short_description text not null default '',
  description text not null default '',
  image text not null default '',
  image_alt text not null default '',
  in_stock boolean not null default true,
  featured boolean not null default false,
  badge text,
  specs jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  color_variants jsonb not null default '[]'::jsonb,
  option_variants jsonb not null default '[]'::jsonb,
  option_label text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Categorías iniciales de Copias Gela
insert into public.categories (id, label, short_label, description, sort_order)
values
  ('cuadernos', 'Cuadernos', 'Cuadernos', 'Formatos A4 y A5, cuadriculados, rayados, espiralados y libretas.', 1),
  ('escritura', 'Escritura y marcado', 'Escritura', 'Lapiceros de tinta seca y líquida, plumones de pizarra, indelebles y resaltadores.', 2),
  ('arte', 'Arte y pintura', 'Arte y pintura', 'Pinturas APU, témperas, crayones, pinceles, colores y manualidades.', 3),
  ('papeleria', 'Papelería', 'Papelería', 'Papel bond Report y Milenium (A4, A3 y oficio), cartulinas estándar y de hilo, papel de regalo.', 4),
  ('escolares', 'Útiles escolares', 'Escolares', 'Tijeras, gomas, reglas, juego de escuadras, borradores, tajadores y folders.', 5),
  ('oficina', 'Artículos de oficina', 'Oficina', 'Archivadores, notas adhesivas, grapadoras, clips, sobres y organización.', 6)
on conflict (id) do nothing;

-- Seguridad (RLS): lectura pública del catálogo.
-- Para producción, restringe insert/update/delete a usuarios autenticados con rol admin.
alter table public.categories enable row level security;
alter table public.products enable row level security;

create policy "Lectura pública de categorías"
  on public.categories for select
  using (true);

create policy "Lectura pública de productos"
  on public.products for select
  using (true);

-- Políticas abiertas solo para pruebas iniciales del CMS (reemplazar con auth.role() = 'authenticated' en producción)
create policy "Gestión de productos desde CMS"
  on public.products for all
  using (true)
  with check (true);
