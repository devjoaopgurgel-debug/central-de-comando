begin;

create table public.action_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.checklist_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.responsibles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (btrim(name) <> ''),
  role text,
  phone text,
  email text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.action_categories (name)
select distinct btrim(category)
from public.action_plans
where category is not null and btrim(category) <> ''
on conflict (name) do nothing;

insert into public.checklist_categories (name)
select distinct btrim(category)
from public.checklist_templates
where category is not null and btrim(category) <> ''
on conflict (name) do nothing;

create trigger action_categories_set_updated_at before update on public.action_categories for each row execute function public.set_updated_at();
create trigger checklist_categories_set_updated_at before update on public.checklist_categories for each row execute function public.set_updated_at();
create trigger responsibles_set_updated_at before update on public.responsibles for each row execute function public.set_updated_at();

alter table public.action_categories enable row level security;
alter table public.checklist_categories enable row level security;
alter table public.responsibles enable row level security;

revoke all on table public.action_categories, public.checklist_categories, public.responsibles from anon, authenticated;
grant select, insert, update on table public.action_categories, public.checklist_categories, public.responsibles to authenticated;

create policy "Authenticated user reads action categories" on public.action_categories for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates action categories" on public.action_categories for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates action categories" on public.action_categories for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads checklist categories" on public.checklist_categories for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates checklist categories" on public.checklist_categories for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates checklist categories" on public.checklist_categories for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads responsibles" on public.responsibles for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates responsibles" on public.responsibles for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates responsibles" on public.responsibles for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

commit;
