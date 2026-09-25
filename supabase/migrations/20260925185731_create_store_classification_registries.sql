begin;

create table public.store_unit_types (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.store_property_types (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  is_active boolean not null default true,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index store_unit_types_active_name_unique_idx
  on public.store_unit_types (lower(btrim(name)))
  where deleted_at is null;
create unique index store_property_types_active_name_unique_idx
  on public.store_property_types (lower(btrim(name)))
  where deleted_at is null;

-- Keep the saved value as an operational snapshot. This matches the existing
-- general-registry pattern and lets old units retain their classification when
-- an option is renamed, inactivated or soft-deleted.
alter table public.stores
  alter column unit_type type text
  using case unit_type::text
    when 'STREET' then 'Rua'
    when 'MALL' then 'Shopping'
    when 'EXPRESS' then 'Express'
    else unit_type::text
  end;
alter table public.stores
  alter column ownership_type type text
  using case ownership_type::text
    when 'OWNED' then 'Própria'
    when 'FRANCHISED' then 'Franqueada'
    else ownership_type::text
  end;
alter table public.stores
  add constraint stores_unit_type_not_blank check (btrim(unit_type) <> ''),
  add constraint stores_ownership_type_not_blank check (btrim(ownership_type) <> '');

insert into public.store_unit_types (name)
select name
from (
  values ('Rua'), ('Shopping'), ('Express')
) as initial(name)
on conflict do nothing;
insert into public.store_unit_types (name)
select distinct btrim(unit_type)
from public.stores
where btrim(unit_type) <> ''
on conflict do nothing;

insert into public.store_property_types (name)
select name
from (
  values ('Própria'), ('Franqueada')
) as initial(name)
on conflict do nothing;
insert into public.store_property_types (name)
select distinct btrim(ownership_type)
from public.stores
where btrim(ownership_type) <> ''
on conflict do nothing;

create trigger store_unit_types_set_updated_at
before update on public.store_unit_types
for each row execute function public.set_updated_at();
create trigger store_property_types_set_updated_at
before update on public.store_property_types
for each row execute function public.set_updated_at();

alter table public.store_unit_types enable row level security;
alter table public.store_property_types enable row level security;
revoke all on table public.store_unit_types, public.store_property_types from anon, authenticated;
grant select, insert, update on table public.store_unit_types, public.store_property_types to authenticated;

create policy "Authenticated user reads store unit types"
  on public.store_unit_types for select to authenticated
  using ((select auth.uid()) is not null);
create policy "Authenticated user creates store unit types"
  on public.store_unit_types for insert to authenticated
  with check ((select auth.uid()) is not null);
create policy "Authenticated user updates store unit types"
  on public.store_unit_types for update to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);
create policy "Authenticated user reads store property types"
  on public.store_property_types for select to authenticated
  using ((select auth.uid()) is not null);
create policy "Authenticated user creates store property types"
  on public.store_property_types for insert to authenticated
  with check ((select auth.uid()) is not null);
create policy "Authenticated user updates store property types"
  on public.store_property_types for update to authenticated
  using ((select auth.uid()) is not null)
  with check ((select auth.uid()) is not null);

alter table public.change_history drop constraint change_history_entity_type_check;
alter table public.change_history add constraint change_history_entity_type_check check (entity_type in (
  'store', 'action_plan', 'action_plan_task', 'checklist_template',
  'checklist_template_item', 'audit', 'audit_item', 'field_visit', 'maintenance_request',
  'document', 'supplier', 'supplier_category', 'action_category',
  'checklist_category', 'responsible', 'visit_type', 'maintenance_type',
  'document_category', 'data_import', 'store_unit_type', 'store_property_type'
));

create trigger store_unit_types_history
after insert or update on public.store_unit_types
for each row execute function public.record_change_history('store_unit_type');
create trigger store_property_types_history
after insert or update on public.store_property_types
for each row execute function public.record_change_history('store_property_type');

create or replace view public.soft_deleted_records
with (security_invoker = true)
as
  select 'store'::text entity_type, id entity_id, name record_name, null::text store_name, deleted_at from public.stores where deleted_at is not null
  union all select 'action_plan', id, title, (select code || ' · ' || name from public.stores where id = store_id), deleted_at from public.action_plans where deleted_at is not null
  union all select 'action_plan_task', id, title, null, deleted_at from public.action_plan_tasks where deleted_at is not null
  union all select 'checklist_template', id, name, null, deleted_at from public.checklist_templates where deleted_at is not null
  union all select 'checklist_template_item', id, title, null, deleted_at from public.checklist_template_items where deleted_at is not null
  union all select 'audit', id, template_name_snapshot, (select code || ' · ' || name from public.stores where id = store_id), deleted_at from public.audits where deleted_at is not null
  union all select 'field_visit', id, objective, (select code || ' · ' || name from public.stores where id = store_id), deleted_at from public.field_visits where deleted_at is not null
  union all select 'maintenance_request', id, title, (select code || ' · ' || name from public.stores where id = store_id), deleted_at from public.maintenance_requests where deleted_at is not null
  union all select 'document', id, title, (select code || ' · ' || name from public.stores where id = store_id), deleted_at from public.documents where deleted_at is not null
  union all select 'supplier', id, name, null, deleted_at from public.suppliers where deleted_at is not null
  union all select 'supplier_category', id, name, null, deleted_at from public.supplier_categories where deleted_at is not null
  union all select 'action_category', id, name, null, deleted_at from public.action_categories where deleted_at is not null
  union all select 'checklist_category', id, name, null, deleted_at from public.checklist_categories where deleted_at is not null
  union all select 'responsible', id, name, null, deleted_at from public.responsibles where deleted_at is not null
  union all select 'visit_type', id, name, null, deleted_at from public.visit_types where deleted_at is not null
  union all select 'maintenance_type', id, name, null, deleted_at from public.maintenance_types where deleted_at is not null
  union all select 'document_category', id, name, null, deleted_at from public.document_categories where deleted_at is not null
  union all select 'data_import', id, original_file_name || ' · ' || total_rows::text || ' linhas · ' || status::text, null, deleted_at from public.data_imports where deleted_at is not null
  union all select 'store_unit_type', id, name, null, deleted_at from public.store_unit_types where deleted_at is not null
  union all select 'store_property_type', id, name, null, deleted_at from public.store_property_types where deleted_at is not null;

create or replace function public.soft_delete_record(p_entity_type text, p_entity_id uuid)
returns boolean language plpgsql security invoker set search_path = public as $$
declare table_name text; affected_rows bigint := 0;
begin
  if auth.uid() is null then raise exception 'Sessão inválida'; end if;
  table_name := case p_entity_type
    when 'store' then 'stores' when 'action_plan' then 'action_plans'
    when 'action_plan_task' then 'action_plan_tasks' when 'checklist_template' then 'checklist_templates'
    when 'checklist_template_item' then 'checklist_template_items' when 'audit' then 'audits'
    when 'field_visit' then 'field_visits' when 'maintenance_request' then 'maintenance_requests'
    when 'document' then 'documents' when 'supplier' then 'suppliers'
    when 'supplier_category' then 'supplier_categories' when 'action_category' then 'action_categories'
    when 'checklist_category' then 'checklist_categories' when 'responsible' then 'responsibles'
    when 'visit_type' then 'visit_types' when 'maintenance_type' then 'maintenance_types'
    when 'document_category' then 'document_categories' when 'data_import' then 'data_imports'
    when 'store_unit_type' then 'store_unit_types'
    when 'store_property_type' then 'store_property_types' else null end;
  if table_name is null then raise exception 'Tipo de registro inválido'; end if;
  execute format('update public.%I set deleted_at = now() where id = $1 and deleted_at is null', table_name) using p_entity_id;
  get diagnostics affected_rows = row_count;
  return affected_rows > 0;
end;
$$;

create or replace function public.restore_soft_deleted_record(p_entity_type text, p_entity_id uuid)
returns boolean language plpgsql security invoker set search_path = public as $$
declare table_name text; affected_rows bigint := 0;
begin
  if auth.uid() is null then raise exception 'Sessão inválida'; end if;
  table_name := case p_entity_type
    when 'store' then 'stores' when 'action_plan' then 'action_plans'
    when 'action_plan_task' then 'action_plan_tasks' when 'checklist_template' then 'checklist_templates'
    when 'checklist_template_item' then 'checklist_template_items' when 'audit' then 'audits'
    when 'field_visit' then 'field_visits' when 'maintenance_request' then 'maintenance_requests'
    when 'document' then 'documents' when 'supplier' then 'suppliers'
    when 'supplier_category' then 'supplier_categories' when 'action_category' then 'action_categories'
    when 'checklist_category' then 'checklist_categories' when 'responsible' then 'responsibles'
    when 'visit_type' then 'visit_types' when 'maintenance_type' then 'maintenance_types'
    when 'document_category' then 'document_categories' when 'data_import' then 'data_imports'
    when 'store_unit_type' then 'store_unit_types'
    when 'store_property_type' then 'store_property_types' else null end;
  if table_name is null then raise exception 'Tipo de registro inválido'; end if;
  execute format('update public.%I set deleted_at = null where id = $1 and deleted_at is not null', table_name) using p_entity_id;
  get diagnostics affected_rows = row_count;
  return affected_rows > 0;
exception when unique_violation then
  raise exception 'Este item não pôde ser restaurado porque existe um conflito com um registro atual.';
end;
$$;

-- Extend the protected permanent-deletion dispatcher without changing the
-- previously deployed implementation for all existing entity types.
alter function public.permanently_delete_soft_deleted_records(jsonb, uuid)
  rename to permanently_delete_soft_deleted_records_with_imports;

create function public.permanently_delete_soft_deleted_records(p_items jsonb, p_actor_user_id uuid)
returns integer language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  item jsonb;
  item_id uuid;
  item_type text;
  remaining jsonb := '[]'::jsonb;
  deleted_count integer := 0;
begin
  if p_actor_user_id is null then
    raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Selecione ao menos um item.' using errcode = '22023';
  end if;

  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type';
    item_id := (item->>'entity_id')::uuid;
    if item_type = 'store_unit_type' then
      if not exists (select 1 from public.store_unit_types where id = item_id and deleted_at is not null) then
        raise exception 'Este item precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023';
      end if;
      delete from public.change_history where entity_type = item_type and entity_id = item_id;
      delete from public.store_unit_types where id = item_id and deleted_at is not null;
      deleted_count := deleted_count + 1;
    elsif item_type = 'store_property_type' then
      if not exists (select 1 from public.store_property_types where id = item_id and deleted_at is not null) then
        raise exception 'Este item precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023';
      end if;
      delete from public.change_history where entity_type = item_type and entity_id = item_id;
      delete from public.store_property_types where id = item_id and deleted_at is not null;
      deleted_count := deleted_count + 1;
    else
      remaining := remaining || jsonb_build_array(item);
    end if;
  end loop;

  if jsonb_array_length(remaining) > 0 then
    deleted_count := deleted_count + public.permanently_delete_soft_deleted_records_with_imports(remaining, p_actor_user_id);
  end if;
  return deleted_count;
end;
$$;

revoke all on function public.permanently_delete_soft_deleted_records_with_imports(jsonb, uuid) from public, anon, authenticated;
revoke all on function public.permanently_delete_soft_deleted_records(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role;

commit;
