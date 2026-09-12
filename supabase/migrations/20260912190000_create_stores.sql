create type public.store_unit_type as enum ('STREET', 'MALL', 'EXPRESS');
create type public.store_ownership_type as enum ('OWNED', 'FRANCHISED');
create type public.store_status as enum ('ACTIVE', 'ATTENTION', 'CRITICAL', 'INACTIVE');

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^UND-[0-9]{2}$'),
  name text not null check (length(trim(name)) > 0),
  city text not null check (length(trim(city)) > 0),
  state varchar(2) not null check (state = upper(state) and length(state) = 2),
  address text not null check (length(trim(address)) > 0),
  manager_name text not null check (length(trim(manager_name)) > 0),
  unit_type public.store_unit_type not null,
  ownership_type public.store_ownership_type not null,
  opening_date date not null,
  employees_count smallint not null check (employees_count >= 0),
  status public.store_status not null default 'ACTIVE',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.stores is 'Cadastro mestre das unidades da Central de Comando.';
comment on column public.stores.status is 'Status operacional informado; não é calculado pelo sistema.';

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Atualizações normais não enviam updated_at e recebem o horário atual.
  -- Cargas determinísticas podem fornecer um timestamp explícito.
  if new.updated_at is not distinct from old.updated_at then
    new.updated_at = now();
  end if;
  return new;
end;
$$;

create trigger stores_set_updated_at
before update on public.stores
for each row execute function public.set_updated_at();

alter table public.stores enable row level security;

revoke all on table public.stores from anon, authenticated;
grant select, insert, update, delete on table public.stores to authenticated;

create policy "Authenticated user manages stores"
on public.stores
for all
to authenticated
using ((select auth.uid()) is not null)
with check ((select auth.uid()) is not null);
