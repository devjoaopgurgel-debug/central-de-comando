begin;

-- Soft deletion preserves operational relationships, evidence and snapshots.
alter table public.stores add column deleted_at timestamptz;
alter table public.action_plans add column deleted_at timestamptz;
alter table public.action_plan_tasks add column deleted_at timestamptz;
alter table public.checklist_templates add column deleted_at timestamptz;
alter table public.checklist_template_items add column deleted_at timestamptz;
alter table public.audits add column deleted_at timestamptz;
alter table public.field_visits add column deleted_at timestamptz;
alter table public.maintenance_requests add column deleted_at timestamptz;
alter table public.documents add column deleted_at timestamptz;
alter table public.suppliers add column deleted_at timestamptz;
alter table public.supplier_categories add column deleted_at timestamptz;
alter table public.action_categories add column deleted_at timestamptz;
alter table public.checklist_categories add column deleted_at timestamptz;
alter table public.responsibles add column deleted_at timestamptz;
alter table public.visit_types add column deleted_at timestamptz;
alter table public.maintenance_types add column deleted_at timestamptz;
alter table public.document_categories add column deleted_at timestamptz;

create index stores_active_records_idx on public.stores (code) where deleted_at is null;
create index action_plans_active_records_idx on public.action_plans (store_id, due_date) where deleted_at is null;
create index audits_active_records_idx on public.audits (store_id, audit_date desc) where deleted_at is null;
create index field_visits_active_records_idx on public.field_visits (store_id, scheduled_start_at) where deleted_at is null;
create index maintenance_requests_active_records_idx on public.maintenance_requests (store_id, due_date) where deleted_at is null;
create index documents_active_records_idx on public.documents (store_id, created_at desc) where deleted_at is null;
create index suppliers_active_records_idx on public.suppliers (name) where deleted_at is null;

create table public.change_history (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in (
    'store', 'action_plan', 'action_plan_task', 'checklist_template',
    'checklist_template_item', 'audit', 'audit_item', 'field_visit', 'maintenance_request',
    'document', 'supplier', 'supplier_category', 'action_category',
    'checklist_category', 'responsible', 'visit_type', 'maintenance_type',
    'document_category'
  )),
  entity_id uuid not null,
  action text not null check (action in ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'DELETED', 'RESTORED', 'VERSION_RESTORED')),
  actor_user_id uuid references auth.users(id) on delete set null,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb,
  reverted_from_history_id uuid references public.change_history(id) on delete set null,
  occurred_at timestamptz not null default now()
);

create index change_history_entity_idx on public.change_history (entity_type, entity_id, occurred_at desc);
create index change_history_occurred_at_idx on public.change_history (occurred_at desc);

create view public.soft_deleted_records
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
  union all select 'document_category', id, name, null, deleted_at from public.document_categories where deleted_at is not null;

grant select on public.soft_deleted_records to authenticated;

alter table public.change_history enable row level security;
revoke all on table public.change_history from anon, authenticated;
grant select on table public.change_history to authenticated;
create policy "Authenticated user reads change history"
  on public.change_history for select to authenticated
  using ((select auth.uid()) is not null);
create function public.record_change_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  old_data jsonb;
  new_data jsonb;
  history_action text;
  restored_from uuid;
begin
  old_data := case when tg_op = 'INSERT' then null else to_jsonb(old) - 'updated_at' end;
  new_data := case when tg_op = 'DELETE' then null else to_jsonb(new) - 'updated_at' end;

  -- File contents and short-lived URLs are never database columns. File paths are
  -- deliberately redacted from history because they are not restoreable metadata.
  if tg_table_name = 'documents' then
    old_data := old_data - 'file_path';
    new_data := new_data - 'file_path';
  end if;

  if tg_op = 'UPDATE' and old_data is not distinct from new_data then
    return new;
  end if;

  history_action := current_setting('app.history_action', true);
  restored_from := nullif(current_setting('app.reverted_from_history_id', true), '')::uuid;
  if history_action is null or history_action = '' then
    if tg_op = 'INSERT' then
      history_action := 'CREATED';
    elsif old_data->>'deleted_at' is null and new_data->>'deleted_at' is not null then
      history_action := 'DELETED';
    elsif old_data->>'deleted_at' is not null and new_data->>'deleted_at' is null then
      history_action := 'RESTORED';
    elsif old_data->>'status' is distinct from new_data->>'status' then
      history_action := 'STATUS_CHANGED';
    else
      history_action := 'UPDATED';
    end if;
  end if;

  insert into public.change_history (
    entity_type, entity_id, action, actor_user_id, before_data, after_data, reverted_from_history_id
  ) values (
    tg_argv[0], coalesce(new.id, old.id), history_action, auth.uid(), old_data, new_data, restored_from
  );
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger stores_history after insert or update on public.stores for each row execute function public.record_change_history('store');
create trigger action_plans_history after insert or update on public.action_plans for each row execute function public.record_change_history('action_plan');
create trigger action_plan_tasks_history after insert or update on public.action_plan_tasks for each row execute function public.record_change_history('action_plan_task');
create trigger checklist_templates_history after insert or update on public.checklist_templates for each row execute function public.record_change_history('checklist_template');
create trigger checklist_template_items_history after insert or update on public.checklist_template_items for each row execute function public.record_change_history('checklist_template_item');
create trigger audits_history after insert or update on public.audits for each row execute function public.record_change_history('audit');
create trigger audit_items_history after update on public.audit_items for each row execute function public.record_change_history('audit_item');
create trigger field_visits_history after insert or update on public.field_visits for each row execute function public.record_change_history('field_visit');
create trigger maintenance_requests_history after insert or update on public.maintenance_requests for each row execute function public.record_change_history('maintenance_request');
create trigger documents_history after insert or update on public.documents for each row execute function public.record_change_history('document');
create trigger suppliers_history after insert or update on public.suppliers for each row execute function public.record_change_history('supplier');
create trigger supplier_categories_history after insert or update on public.supplier_categories for each row execute function public.record_change_history('supplier_category');
create trigger action_categories_history after insert or update on public.action_categories for each row execute function public.record_change_history('action_category');
create trigger checklist_categories_history after insert or update on public.checklist_categories for each row execute function public.record_change_history('checklist_category');
create trigger responsibles_history after insert or update on public.responsibles for each row execute function public.record_change_history('responsible');
create trigger visit_types_history after insert or update on public.visit_types for each row execute function public.record_change_history('visit_type');
create trigger maintenance_types_history after insert or update on public.maintenance_types for each row execute function public.record_change_history('maintenance_type');
create trigger document_categories_history after insert or update on public.document_categories for each row execute function public.record_change_history('document_category');

create function public.soft_delete_record(p_entity_type text, p_entity_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  table_name text;
  affected_rows bigint := 0;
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
    when 'document_category' then 'document_categories' else null end;
  if table_name is null then raise exception 'Tipo de registro inválido'; end if;
  execute format('update public.%I set deleted_at = now() where id = $1 and deleted_at is null', table_name)
    using p_entity_id;
  get diagnostics affected_rows = row_count;
  return affected_rows > 0;
end;
$$;

create function public.restore_soft_deleted_record(p_entity_type text, p_entity_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  table_name text;
  affected_rows bigint := 0;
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
    when 'document_category' then 'document_categories' else null end;
  if table_name is null then raise exception 'Tipo de registro inválido'; end if;
  execute format('update public.%I set deleted_at = null where id = $1 and deleted_at is not null', table_name)
    using p_entity_id;
  get diagnostics affected_rows = row_count;
  return affected_rows > 0;
exception when unique_violation then
  raise exception 'Este item não pôde ser restaurado porque existe um conflito com um registro atual.';
end;
$$;

-- Version restore intentionally supports only whitelisted, non-relational fields.
create function public.restore_history_version(p_history_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = public
as $$
declare
  item public.change_history%rowtype;
  data jsonb;
  restored boolean := false;
begin
  if auth.uid() is null then raise exception 'Sessão inválida'; end if;
  select * into item from public.change_history where id = p_history_id;
  if not found or item.after_data is null then return false; end if;
  data := item.after_data;
  perform set_config('app.history_action', 'VERSION_RESTORED', true);
  perform set_config('app.reverted_from_history_id', p_history_id::text, true);
  case item.entity_type
    when 'store' then update public.stores set name = data->>'name', city = data->>'city', state = data->>'state', address = data->>'address', manager_name = data->>'manager_name', employees_count = (data->>'employees_count')::smallint, status = (data->>'status')::public.store_status, is_active = (data->>'is_active')::boolean where id = item.entity_id and deleted_at is null;
    when 'action_plan' then update public.action_plans set title = data->>'title', problem = data->>'problem', action_description = data->>'action_description', category = data->>'category', responsible_name = data->>'responsible_name', priority = (data->>'priority')::public.action_plan_priority, due_date = (data->>'due_date')::date, cost = nullif(data->>'cost', '')::numeric where id = item.entity_id and deleted_at is null;
    when 'checklist_template' then update public.checklist_templates set name = data->>'name', description = data->>'description', category = data->>'category' where id = item.entity_id and deleted_at is null;
    when 'document' then update public.documents set title = data->>'title', description = data->>'description', document_date = nullif(data->>'document_date', '')::date, expires_on = nullif(data->>'expires_on', '')::date where id = item.entity_id and deleted_at is null;
    when 'supplier' then update public.suppliers set name = data->>'name', legal_name = data->>'legal_name', cnpj = data->>'cnpj', contact_name = data->>'contact_name', phone = data->>'phone', whatsapp = data->>'whatsapp', email = data->>'email', state = data->>'state', city = data->>'city', address = data->>'address', notes = data->>'notes' where id = item.entity_id and deleted_at is null;
    when 'maintenance_request' then update public.maintenance_requests set title = data->>'title', description = data->>'description', priority = (data->>'priority')::public.maintenance_priority, responsible_name = data->>'responsible_name', due_date = nullif(data->>'due_date', '')::date, estimated_cost = nullif(data->>'estimated_cost', '')::numeric where id = item.entity_id and deleted_at is null;
    else
      perform set_config('app.history_action', '', true);
      perform set_config('app.reverted_from_history_id', '', true);
      return false;
  end case;
  restored := found;
  perform set_config('app.history_action', '', true);
  perform set_config('app.reverted_from_history_id', '', true);
  return restored;
exception when unique_violation or check_violation or foreign_key_violation then
  perform set_config('app.history_action', '', true);
  perform set_config('app.reverted_from_history_id', '', true);
  raise exception 'Esta versão não pôde ser restaurada porque existe um conflito com o registro atual.';
end;
$$;

revoke all on function public.soft_delete_record(text, uuid), public.restore_soft_deleted_record(text, uuid), public.restore_history_version(uuid) from public, anon;
grant execute on function public.soft_delete_record(text, uuid), public.restore_soft_deleted_record(text, uuid), public.restore_history_version(uuid) to authenticated;
revoke all on function public.record_change_history() from public, anon, authenticated;

revoke delete on table public.stores, public.action_plans, public.action_plan_tasks, public.checklist_templates, public.checklist_template_items, public.audits, public.field_visits, public.maintenance_requests, public.documents, public.suppliers, public.supplier_categories, public.action_categories, public.checklist_categories, public.responsibles, public.visit_types, public.maintenance_types, public.document_categories from authenticated;

commit;
