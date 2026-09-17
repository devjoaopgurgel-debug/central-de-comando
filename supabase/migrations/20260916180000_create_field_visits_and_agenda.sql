begin;

create type public.visit_status as enum ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELED');

create table public.visit_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.field_visits (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  visit_type_id uuid not null references public.visit_types(id) on delete restrict,
  visit_type_name_snapshot text not null check (btrim(visit_type_name_snapshot) <> ''),
  scheduled_start_at timestamptz not null,
  scheduled_end_at timestamptz,
  responsible_name text not null check (btrim(responsible_name) <> ''),
  objective text not null check (btrim(objective) <> ''),
  status public.visit_status not null default 'SCHEDULED',
  notes text,
  findings text,
  next_steps text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint field_visits_scheduled_end_after_start check (
    scheduled_end_at is null or scheduled_end_at > scheduled_start_at
  ),
  constraint field_visits_completion_consistency check (
    (status = 'COMPLETED' and completed_at is not null)
    or (status <> 'COMPLETED' and completed_at is null)
  )
);

create index field_visits_store_id_idx on public.field_visits(store_id);
create index field_visits_status_idx on public.field_visits(status);
create index field_visits_scheduled_start_at_idx on public.field_visits(scheduled_start_at);
create index field_visits_visit_type_id_idx on public.field_visits(visit_type_id);
create index field_visits_status_scheduled_start_at_idx on public.field_visits(status, scheduled_start_at);

create trigger visit_types_set_updated_at before update on public.visit_types for each row execute function public.set_updated_at();
create trigger field_visits_set_updated_at before update on public.field_visits for each row execute function public.set_updated_at();

alter table public.visit_types enable row level security;
alter table public.field_visits enable row level security;

revoke all on table public.visit_types, public.field_visits from anon, authenticated;
grant select, insert, update on table public.visit_types, public.field_visits to authenticated;

create policy "Authenticated user reads visit types" on public.visit_types for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates visit types" on public.visit_types for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates visit types" on public.visit_types for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads field visits" on public.field_visits for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates field visits" on public.field_visits for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates field visits" on public.field_visits for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

commit;
