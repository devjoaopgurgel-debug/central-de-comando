begin;

create table public.supplier_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_category_id uuid references public.supplier_categories(id) on delete restrict,
  supplier_category_name_snapshot text,
  name text not null check (btrim(name) <> ''), legal_name text, cnpj text,
  contact_name text, phone text, whatsapp text, email text,
  state text, city text, address text, notes text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint suppliers_category_snapshot_consistency check ((supplier_category_id is null) or btrim(coalesce(supplier_category_name_snapshot, '')) <> '')
);

alter table public.maintenance_requests add column supplier_id uuid references public.suppliers(id) on delete restrict;
create index suppliers_category_id_idx on public.suppliers(supplier_category_id);
create index suppliers_is_active_idx on public.suppliers(is_active);
create index suppliers_name_idx on public.suppliers(name);
create index maintenance_requests_supplier_id_idx on public.maintenance_requests(supplier_id);
create trigger supplier_categories_set_updated_at before update on public.supplier_categories for each row execute function public.set_updated_at();
create trigger suppliers_set_updated_at before update on public.suppliers for each row execute function public.set_updated_at();
alter table public.supplier_categories enable row level security;
alter table public.suppliers enable row level security;
revoke all on table public.supplier_categories, public.suppliers from anon, authenticated;
grant select, insert, update on table public.supplier_categories, public.suppliers to authenticated;
create policy "Authenticated user reads supplier categories" on public.supplier_categories for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates supplier categories" on public.supplier_categories for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates supplier categories" on public.supplier_categories for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads suppliers" on public.suppliers for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates suppliers" on public.suppliers for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates suppliers" on public.suppliers for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

commit;
