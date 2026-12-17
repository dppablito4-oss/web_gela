-- Esquema SQL para el Panel Admin CMS de Copias Gela en Supabase
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

begin;

create table if not exists public.copias_gela_categories (
  id text primary key,
  label text not null,
  short_label text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.copias_gela_products (
  id text primary key,
  name text not null,
  category text not null references public.copias_gela_categories(id) on update cascade,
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

create or replace function public.set_copias_gela_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists copias_gela_products_set_updated_at on public.copias_gela_products;
create trigger copias_gela_products_set_updated_at
  before update on public.copias_gela_products
  for each row
  execute function public.set_copias_gela_updated_at();

-- Categorías iniciales de Copias Gela
insert into public.copias_gela_categories (id, label, short_label, description, sort_order)
values
  ('cuadernos', 'Cuadernos', 'Cuadernos', 'Formatos A4 y A5, cuadriculados, rayados, espiralados y libretas.', 1),
  ('escritura', 'Escritura y marcado', 'Escritura', 'Lapiceros de tinta seca y líquida, plumones de pizarra, indelebles y resaltadores.', 2),
  ('arte', 'Arte y pintura', 'Arte y pintura', 'Pinturas APU, témperas, crayones, pinceles, colores y manualidades.', 3),
  ('papeleria', 'Papelería', 'Papelería', 'Papel bond A4, A3 y oficio, cartulinas estándar y de hilo, papel de regalo.', 4),
  ('escolares', 'Útiles escolares', 'Escolares', 'Tijeras, gomas, reglas, juego de escuadras, borradores, tajadores y folders.', 5),
  ('oficina', 'Artículos de oficina', 'Oficina', 'Archivadores, notas adhesivas, grapadoras, clips, sobres y organización.', 6)
on conflict (id) do nothing;

create index if not exists copias_gela_products_category_idx
  on public.copias_gela_products (category);

alter table public.copias_gela_categories enable row level security;
alter table public.copias_gela_products enable row level security;

revoke all on public.copias_gela_categories, public.copias_gela_products from public, anon, authenticated;
grant select on public.copias_gela_categories, public.copias_gela_products to anon, authenticated;
grant insert, update, delete on public.copias_gela_products to authenticated;

drop policy if exists "Lectura pública de categorías" on public.copias_gela_categories;
create policy "Lectura pública de categorías"
  on public.copias_gela_categories for select to anon, authenticated
  using (true);

drop policy if exists "Lectura pública de productos" on public.copias_gela_products;
create policy "Lectura pública de productos"
  on public.copias_gela_products for select to anon, authenticated
  using (true);

drop policy if exists "Gestión de productos desde CMS" on public.copias_gela_products;
drop policy if exists "Inserción de productos desde CMS" on public.copias_gela_products;
create policy "Inserción de productos desde CMS"
  on public.copias_gela_products for insert to authenticated
  with check (
    coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

drop policy if exists "Actualización de productos desde CMS" on public.copias_gela_products;
create policy "Actualización de productos desde CMS"
  on public.copias_gela_products for update to authenticated
  using (
    coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  )
  with check (
    coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

drop policy if exists "Eliminación de productos desde CMS" on public.copias_gela_products;
create policy "Eliminación de productos desde CMS"
  on public.copias_gela_products for delete to authenticated
  using (
    coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

-- Almacenamiento de fotos de productos (bucket público con límite de tamaño y tipos MIME)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Lectura pública de imágenes de productos" on storage.objects;
create policy "Lectura pública de imágenes de productos"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "Gestión de imágenes de productos desde CMS" on storage.objects;
drop policy if exists "Inserción de imágenes de productos desde CMS" on storage.objects;
create policy "Inserción de imágenes de productos desde CMS"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

drop policy if exists "Actualización de imágenes de productos desde CMS" on storage.objects;
create policy "Actualización de imágenes de productos desde CMS"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'product-images'
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  )
  with check (
    bucket_id = 'product-images'
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

drop policy if exists "Eliminación de imágenes de productos desde CMS" on storage.objects;
create policy "Eliminación de imágenes de productos desde CMS"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'product-images'
    and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) is false
    and (select auth.jwt()) -> 'app_metadata' -> 'copias_gela_admin' = 'true'::jsonb
  );

commit;
