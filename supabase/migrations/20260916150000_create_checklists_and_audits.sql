begin;

create type public.audit_status as enum ('DRAFT', 'IN_PROGRESS', 'COMPLETED', 'CANCELED');
create type public.audit_item_result as enum ('COMPLIANT', 'NON_COMPLIANT', 'NOT_APPLICABLE');

create table public.checklist_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  description text,
  category text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.checklist_template_items (
  id uuid primary key default gen_random_uuid(),
  checklist_template_id uuid not null references public.checklist_templates(id) on delete restrict,
  title text not null check (btrim(title) <> ''),
  description text,
  sort_order integer not null check (sort_order >= 0),
  is_required boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audits (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  checklist_template_id uuid not null references public.checklist_templates(id) on delete restrict,
  template_name_snapshot text not null check (btrim(template_name_snapshot) <> ''),
  audit_date date not null,
  responsible_name text not null check (btrim(responsible_name) <> ''),
  status public.audit_status not null default 'DRAFT',
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint audits_completion_consistency check (
    (status = 'COMPLETED' and completed_at is not null)
    or (status <> 'COMPLETED' and completed_at is null)
  )
);

create table public.audit_items (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits(id) on delete restrict,
  source_checklist_item_id uuid references public.checklist_template_items(id) on delete set null,
  title text not null check (btrim(title) <> ''),
  description text,
  sort_order integer not null check (sort_order >= 0),
  is_required boolean not null default true,
  result public.audit_item_result,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (audit_id, sort_order)
);

create index checklist_template_items_template_id_idx on public.checklist_template_items(checklist_template_id);
create index audits_store_id_idx on public.audits(store_id);
create index audits_status_idx on public.audits(status);
create index audits_audit_date_idx on public.audits(audit_date desc);
create index audit_items_audit_id_idx on public.audit_items(audit_id);

create function public.create_audit_with_snapshot(
  p_store_id uuid,
  p_template_id uuid,
  p_audit_date date,
  p_responsible_name text,
  p_notes text default null
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  new_audit_id uuid;
begin
  insert into public.audits (
    store_id,
    checklist_template_id,
    template_name_snapshot,
    audit_date,
    responsible_name,
    notes
  )
  select
    p_store_id,
    template.id,
    template.name,
    p_audit_date,
    p_responsible_name,
    p_notes
  from public.checklist_templates as template
  where template.id = p_template_id
    and template.is_active
  returning id into new_audit_id;

  if new_audit_id is null then
    raise exception 'Checklist ativo não encontrado';
  end if;

  insert into public.audit_items (
    audit_id,
    source_checklist_item_id,
    title,
    description,
    sort_order,
    is_required
  )
  select
    new_audit_id,
    item.id,
    item.title,
    item.description,
    (row_number() over (order by item.sort_order, item.id) - 1)::integer,
    item.is_required
  from public.checklist_template_items as item
  where item.checklist_template_id = p_template_id
  order by item.sort_order, item.id;

  if not found then
    raise exception 'O checklist precisa de ao menos um item';
  end if;

  return new_audit_id;
end;
$$;

create trigger checklist_templates_set_updated_at before update on public.checklist_templates for each row execute function public.set_updated_at();
create trigger checklist_template_items_set_updated_at before update on public.checklist_template_items for each row execute function public.set_updated_at();
create trigger audits_set_updated_at before update on public.audits for each row execute function public.set_updated_at();
create trigger audit_items_set_updated_at before update on public.audit_items for each row execute function public.set_updated_at();

alter table public.checklist_templates enable row level security;
alter table public.checklist_template_items enable row level security;
alter table public.audits enable row level security;
alter table public.audit_items enable row level security;

revoke all on table public.checklist_templates, public.checklist_template_items, public.audits, public.audit_items from anon, authenticated;
grant select, insert, update on table public.checklist_templates, public.checklist_template_items, public.audits, public.audit_items to authenticated;
revoke all on function public.create_audit_with_snapshot(uuid, uuid, date, text, text) from public, anon;
grant execute on function public.create_audit_with_snapshot(uuid, uuid, date, text, text) to authenticated;

create policy "Authenticated user reads checklist templates" on public.checklist_templates for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates checklist templates" on public.checklist_templates for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates checklist templates" on public.checklist_templates for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads checklist template items" on public.checklist_template_items for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates checklist template items" on public.checklist_template_items for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates checklist template items" on public.checklist_template_items for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads audits" on public.audits for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates audits" on public.audits for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates audits" on public.audits for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);
create policy "Authenticated user reads audit items" on public.audit_items for select to authenticated using ((select auth.uid()) is not null);
create policy "Authenticated user creates audit items" on public.audit_items for insert to authenticated with check ((select auth.uid()) is not null);
create policy "Authenticated user updates audit items" on public.audit_items for update to authenticated using ((select auth.uid()) is not null) with check ((select auth.uid()) is not null);

commit;
