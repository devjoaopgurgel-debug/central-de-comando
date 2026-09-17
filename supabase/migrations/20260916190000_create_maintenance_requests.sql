begin;

create type public.maintenance_priority as enum ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
create type public.maintenance_status as enum ('OPEN', 'IN_PROGRESS', 'WAITING', 'COMPLETED', 'CANCELED');

create table public.maintenance_types (
  id uuid primary key default gen_random_uuid(), name text not null unique check (btrim(name) <> ''), is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table public.maintenance_requests (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  maintenance_type_id uuid not null references public.maintenance_types(id) on delete restrict,
  maintenance_type_name_snapshot text not null check (btrim(maintenance_type_name_snapshot) <> ''),
  title text not null check (btrim(title) <> ''), description text not null check (btrim(description) <> ''),
  priority public.maintenance_priority not null default 'MEDIUM', status public.maintenance_status not null default 'OPEN',
  responsible_name text, supplier_name text, opened_at timestamptz not null default now(), due_date date,
  estimated_cost numeric(14,2) check (estimated_cost is null or estimated_cost >= 0),
  final_cost numeric(14,2) check (final_cost is null or final_cost >= 0), resolution text, completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint maintenance_requests_completion_consistency check ((status = 'COMPLETED' and completed_at is not null) or (status <> 'COMPLETED' and completed_at is null))
);

create table public.maintenance_updates (
  id uuid primary key default gen_random_uuid(), maintenance_request_id uuid not null references public.maintenance_requests(id) on delete restrict,
  update_type text not null check (btrim(update_type) <> ''), from_status public.maintenance_status, to_status public.maintenance_status,
  note text, created_at timestamptz not null default now()
);

create index maintenance_requests_store_id_idx on public.maintenance_requests(store_id);
create index maintenance_requests_status_idx on public.maintenance_requests(status);
create index maintenance_requests_priority_idx on public.maintenance_requests(priority);
create index maintenance_requests_due_date_idx on public.maintenance_requests(due_date);
create index maintenance_requests_type_id_idx on public.maintenance_requests(maintenance_type_id);
create index maintenance_requests_status_due_date_idx on public.maintenance_requests(status, due_date);
create index maintenance_updates_request_id_idx on public.maintenance_updates(maintenance_request_id);
create index maintenance_updates_created_at_idx on public.maintenance_updates(created_at desc);

create trigger maintenance_types_set_updated_at before update on public.maintenance_types for each row execute function public.set_updated_at();
create trigger maintenance_requests_set_updated_at before update on public.maintenance_requests for each row execute function public.set_updated_at();

alter table public.maintenance_types enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.maintenance_updates enable row level security;
revoke all on table public.maintenance_types, public.maintenance_requests, public.maintenance_updates from anon, authenticated;
grant select, insert, update on table public.maintenance_types, public.maintenance_requests to authenticated;
grant select, insert on table public.maintenance_updates to authenticated;

create policy "Authenticated user reads maintenance types" on public.maintenance_types for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates maintenance types" on public.maintenance_types for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates maintenance types" on public.maintenance_types for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads maintenance requests" on public.maintenance_requests for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates maintenance requests" on public.maintenance_requests for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates maintenance requests" on public.maintenance_requests for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads maintenance updates" on public.maintenance_updates for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates maintenance updates" on public.maintenance_updates for insert to authenticated with check ((select auth.uid()) is not null);

commit;
