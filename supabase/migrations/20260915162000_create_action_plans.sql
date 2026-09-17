begin;

create type public.action_plan_priority as enum ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
create type public.action_plan_status as enum ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'CANCELED');
create type public.action_plan_task_status as enum ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELED');

create table public.action_plans (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  title text not null check (btrim(title) <> ''),
  problem text not null check (btrim(problem) <> ''),
  action_description text not null check (btrim(action_description) <> ''),
  category text,
  origin text not null default 'MANUAL' check (btrim(origin) <> ''),
  responsible_name text not null check (btrim(responsible_name) <> ''),
  priority public.action_plan_priority not null default 'MEDIUM',
  due_date date not null,
  status public.action_plan_status not null default 'OPEN',
  result text,
  cost numeric(14,2) check (cost is null or cost >= 0),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint action_plans_completion_consistency check (
    (status = 'COMPLETED' and completed_at is not null)
    or (status <> 'COMPLETED' and completed_at is null)
  )
);

create table public.action_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  action_plan_id uuid not null references public.action_plans(id) on delete restrict,
  title text not null check (btrim(title) <> ''),
  description text,
  responsible_name text,
  due_date date,
  status public.action_plan_task_status not null default 'PENDING',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint action_plan_tasks_completion_consistency check (
    (status = 'COMPLETED' and completed_at is not null)
    or (status <> 'COMPLETED' and completed_at is null)
  )
);

create index action_plans_store_id_idx on public.action_plans(store_id);
create index action_plans_status_due_date_idx on public.action_plans(status, due_date);
create index action_plan_tasks_action_plan_id_idx on public.action_plan_tasks(action_plan_id);
create index action_plan_tasks_status_idx on public.action_plan_tasks(status);

create trigger action_plans_set_updated_at
before update on public.action_plans
for each row execute function public.set_updated_at();

create trigger action_plan_tasks_set_updated_at
before update on public.action_plan_tasks
for each row execute function public.set_updated_at();

alter table public.action_plans enable row level security;
alter table public.action_plan_tasks enable row level security;

revoke all on table public.action_plans from anon, authenticated;
revoke all on table public.action_plan_tasks from anon, authenticated;
grant select, insert, update on table public.action_plans to authenticated;
grant select, insert, update on table public.action_plan_tasks to authenticated;

create policy "Authenticated user reads action plans" on public.action_plans for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates action plans" on public.action_plans for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates action plans" on public.action_plans for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads action plan tasks" on public.action_plan_tasks for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates action plan tasks" on public.action_plan_tasks for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates action plan tasks" on public.action_plan_tasks for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

commit;
