-- Agua Wander: esquema inicial. Ejecutar en Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'operador' check (role in ('admin','ventas','inventario','produccion','distribucion','operador')),
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  address text,
  customer_type text not null default 'Hogar',
  notes text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Botellones',
  stock numeric(12,2) not null default 0 check (stock >= 0),
  min_stock numeric(12,2) not null default 0 check (min_stock >= 0),
  unit_price numeric(12,2) not null default 0 check (unit_price >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id),
  status text not null default 'pendiente' check (status in ('pendiente','confirmado','en_ruta','entregado','cancelado')),
  order_date timestamptz not null default now(),
  delivery_address text,
  notes text,
  subtotal numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  created_by uuid references auth.users(id)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  quantity numeric(12,2) not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  line_total numeric(12,2) generated always as (quantity * unit_price) stored
);

create table if not exists public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id),
  movement_type text not null check (movement_type in ('entrada','salida','ajuste','produccion')),
  quantity numeric(12,2) not null check (quantity > 0),
  reference text,
  notes text,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id)
);

-- RLS: no habilitar acceso anónimo. Las cuentas autenticadas pueden operar;
-- posteriormente se restringirá por rol mediante policies específicas.
do $$ declare t text; begin
  foreach t in array array['profiles','clients','products','orders','order_items','inventory_movements'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

create policy "authenticated users read profiles" on public.profiles for select to authenticated using (true);
create policy "users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "authenticated users manage clients" on public.clients for all to authenticated using (true) with check (true);
create policy "authenticated users manage products" on public.products for all to authenticated using (true) with check (true);
create policy "authenticated users manage orders" on public.orders for all to authenticated using (true) with check (true);
create policy "authenticated users manage order items" on public.order_items for all to authenticated using (true) with check (true);
create policy "authenticated users manage inventory movements" on public.inventory_movements for all to authenticated using (true) with check (true);

-- Catálogo inicial: modifica precios y existencias reales antes de operar.
insert into public.products (name, category, stock, min_stock, unit_price)
values ('Botellón 5 galones','Botellones',0,50,0),('Tapas','Tapas',0,200,0),('Etiquetas','Insumos',0,100,0),('Film retráctil','Insumos',0,20,0),('Empaques','Empaques',0,50,0)
on conflict do nothing;
-- Permisos de acceso para Agua Wander
revoke all on table
  public.profiles,
  public.clients,
  public.products,
  public.orders,
  public.order_items,
  public.inventory_movements
from anon, authenticated;

grant usage on schema public to authenticated;

grant select on public.profiles
to authenticated;

grant update (full_name) on public.profiles
to authenticated;

grant select, insert, update, delete on
  public.clients,
  public.products,
  public.orders,
  public.order_items,
  public.inventory_movements
to authenticated;