begin;

-- Existing imports predate the reversible trail and deliberately remain ineligible
-- for automatic metric reversal. New imports are marked complete only after every
-- valid metric has been recorded by apply_data_import_metric.
alter table public.data_imports
  add column deleted_at timestamptz,
  add column reversal_tracking_complete boolean not null default false;

create index data_imports_active_records_idx
  on public.data_imports (created_at desc) where deleted_at is null;

create table public.data_import_changes (
  id uuid primary key default gen_random_uuid(),
  import_id uuid not null references public.data_imports(id) on delete restrict,
  metric_id uuid not null,
  store_id uuid not null references public.stores(id) on delete restrict,
  metric_date date not null,
  operation text not null check (operation in ('CREATED', 'UPDATED')),
  before_data jsonb,
  after_data jsonb not null,
  created_at timestamptz not null default now(),
  unique (import_id, store_id, metric_date),
  check (
    (operation = 'CREATED' and before_data is null)
    or (operation = 'UPDATED' and before_data is not null)
  )
);

create index data_import_changes_import_idx on public.data_import_changes (import_id, created_at desc, id desc);
create index data_import_changes_metric_idx on public.data_import_changes (metric_id, created_at desc, id desc);
alter table public.data_import_changes enable row level security;
revoke all on table public.data_import_changes from public, anon, authenticated;

-- Reversal snapshots deliberately contain business state only. Timestamps are
-- operational metadata and must not prevent A -> B -> A reversals.
create function public.commercial_metric_reversal_state(p_metric public.commercial_metrics)
returns jsonb language sql stable security invoker set search_path = pg_catalog, public as $$
  select jsonb_build_object(
    'id', p_metric.id,
    'store_id', p_metric.store_id,
    'metric_date', p_metric.metric_date,
    'revenue', p_metric.revenue,
    'target_revenue', p_metric.target_revenue,
    'revenue_last_year', p_metric.revenue_last_year,
    'average_ticket', p_metric.average_ticket,
    'transaction_count', p_metric.transaction_count,
    'product_sales', p_metric.product_sales,
    'data_import_id', p_metric.data_import_id
  );
$$;

alter table public.change_history drop constraint change_history_entity_type_check;
alter table public.change_history add constraint change_history_entity_type_check check (entity_type in (
  'store', 'action_plan', 'action_plan_task', 'checklist_template',
  'checklist_template_item', 'audit', 'audit_item', 'field_visit', 'maintenance_request',
  'document', 'supplier', 'supplier_category', 'action_category',
  'checklist_category', 'responsible', 'visit_type', 'maintenance_type',
  'document_category', 'data_import'
));
create trigger data_imports_history after insert or update on public.data_imports
  for each row execute function public.record_change_history('data_import');

-- The import-facing view remains intentionally compact while exposing the facts
-- needed to recognise a deleted import in Histórico.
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
  union all select 'data_import', id,
    original_file_name || ' · ' || total_rows::text || ' linhas · ' || status::text,
    null, deleted_at from public.data_imports where deleted_at is not null;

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
    when 'document_category' then 'document_categories' when 'data_import' then 'data_imports' else null end;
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
    when 'document_category' then 'document_categories' when 'data_import' then 'data_imports' else null end;
  if table_name is null then raise exception 'Tipo de registro inválido'; end if;
  execute format('update public.%I set deleted_at = null where id = $1 and deleted_at is not null', table_name) using p_entity_id;
  get diagnostics affected_rows = row_count;
  return affected_rows > 0;
exception when unique_violation then
  raise exception 'Este item não pôde ser restaurado porque existe um conflito com um registro atual.';
end;
$$;

-- One metric and its before/after snapshots are committed by the same database
-- transaction. Browser clients cannot write the trail directly.
create function public.apply_data_import_metric(
  p_import_id uuid, p_store_id uuid, p_metric_date date, p_revenue numeric,
  p_target_revenue numeric, p_revenue_last_year numeric, p_average_ticket numeric,
  p_transaction_count integer, p_product_sales numeric
) returns text language plpgsql security definer set search_path = pg_catalog, public as $$
declare previous_metric public.commercial_metrics%rowtype; saved_metric public.commercial_metrics%rowtype; operation_value text;
begin
  if auth.uid() is null then raise exception 'Sessão inválida' using errcode = '42501'; end if;
  perform 1 from public.data_imports where id = p_import_id and status = 'PROCESSING' and deleted_at is null for update;
  if not found then raise exception 'A importação não está disponível para processamento.' using errcode = '22023'; end if;
  select * into previous_metric from public.commercial_metrics where store_id = p_store_id and metric_date = p_metric_date for update;
  if found then
    operation_value := 'UPDATED';
    update public.commercial_metrics set revenue = p_revenue, target_revenue = p_target_revenue,
      revenue_last_year = p_revenue_last_year, average_ticket = p_average_ticket,
      transaction_count = p_transaction_count, product_sales = p_product_sales,
      data_import_id = p_import_id where id = previous_metric.id returning * into saved_metric;
  else
    operation_value := 'CREATED';
    insert into public.commercial_metrics (store_id, metric_date, revenue, target_revenue, revenue_last_year, average_ticket, transaction_count, product_sales, data_import_id)
      values (p_store_id, p_metric_date, p_revenue, p_target_revenue, p_revenue_last_year, p_average_ticket, p_transaction_count, p_product_sales, p_import_id)
      returning * into saved_metric;
  end if;
  insert into public.data_import_changes (import_id, metric_id, store_id, metric_date, operation, before_data, after_data)
    values (p_import_id, saved_metric.id, p_store_id, p_metric_date, operation_value,
      case when operation_value = 'UPDATED' then public.commercial_metric_reversal_state(previous_metric) else null end,
      public.commercial_metric_reversal_state(saved_metric));
  return operation_value;
end;
$$;

-- A browser cannot mark an old import as reversible. Completion is allowed only
-- through this function after the exact number of metric snapshots is present.
create function public.finalize_data_import(
  p_import_id uuid, p_inserted_rows integer, p_updated_rows integer,
  p_rejected_rows integer, p_status public.data_import_status
) returns boolean language plpgsql security definer set search_path = pg_catalog, public as $$
declare change_count integer;
begin
  if auth.uid() is null then raise exception 'Sessão inválida' using errcode = '42501'; end if;
  if p_status not in ('COMPLETED', 'COMPLETED_WITH_ERRORS') then raise exception 'Situação final da importação inválida.' using errcode = '22023'; end if;
  perform 1 from public.data_imports where id = p_import_id and status = 'PROCESSING' and deleted_at is null for update;
  if not found then raise exception 'A importação não está disponível para conclusão.' using errcode = '22023'; end if;
  select count(*) into change_count from public.data_import_changes where import_id = p_import_id;
  if change_count <> p_inserted_rows + p_updated_rows then raise exception 'A trilha de reversão desta importação está incompleta.' using errcode = '22023'; end if;
  perform set_config('app.import_reversal_tracking_finalized', 'true', true);
  update public.data_imports set completed_at = now(), inserted_rows = p_inserted_rows,
    updated_rows = p_updated_rows, rejected_rows = p_rejected_rows, status = p_status,
    reversal_tracking_complete = true where id = p_import_id;
  return true;
end;
$$;

create function public.prevent_unverified_import_tracking()
returns trigger language plpgsql security definer set search_path = pg_catalog, public as $$
begin
  if old.reversal_tracking_complete is false and new.reversal_tracking_complete is true
    and current_setting('app.import_reversal_tracking_finalized', true) is distinct from 'true' then
    raise exception 'A trilha de reversão só pode ser concluída pelo processamento da importação.' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger data_imports_protect_reversal_tracking before update on public.data_imports
  for each row execute function public.prevent_unverified_import_tracking();

-- apply_data_import_metric is called once per valid row. If a later call fails,
-- this compensates every earlier successful call before marking the batch FAILED.
create function public.abort_data_import(p_import_id uuid, p_failure_message text)
returns boolean language plpgsql security definer set search_path = pg_catalog, public as $$
declare change_row public.data_import_changes%rowtype; current_metric public.commercial_metrics%rowtype; previous_metric public.commercial_metrics%rowtype;
begin
  if auth.uid() is null then raise exception 'Sessão inválida' using errcode = '42501'; end if;
  if p_failure_message is null or btrim(p_failure_message) = '' then
    p_failure_message := 'A importação foi interrompida e seus dados foram revertidos.';
  end if;
  perform 1 from public.data_imports where id = p_import_id and status = 'PROCESSING' and deleted_at is null for update;
  if not found then raise exception 'A importação não está disponível para cancelamento.' using errcode = '22023'; end if;
  for change_row in select * from public.data_import_changes where import_id = p_import_id order by created_at desc, id desc loop
    select * into current_metric from public.commercial_metrics where id = change_row.metric_id for update;
    if not found or public.commercial_metric_reversal_state(current_metric) is distinct from change_row.after_data then
      raise exception 'A importação não pôde ser desfeita porque uma métrica foi alterada durante o processamento.' using errcode = '23505';
    end if;
    if change_row.operation = 'CREATED' then
      delete from public.commercial_metrics where id = change_row.metric_id;
    else
      select * into previous_metric from jsonb_populate_record(null::public.commercial_metrics, change_row.before_data);
      update public.commercial_metrics set store_id = previous_metric.store_id, metric_date = previous_metric.metric_date,
        revenue = previous_metric.revenue, target_revenue = previous_metric.target_revenue,
        revenue_last_year = previous_metric.revenue_last_year, average_ticket = previous_metric.average_ticket,
        transaction_count = previous_metric.transaction_count, product_sales = previous_metric.product_sales,
        data_import_id = previous_metric.data_import_id where id = change_row.metric_id;
    end if;
  end loop;
  delete from public.data_import_changes where import_id = p_import_id;
  perform set_config('app.import_reversal_tracking_finalized', 'true', true);
  update public.data_imports set status = 'FAILED', completed_at = now(), failure_message = p_failure_message
    , reversal_tracking_complete = true where id = p_import_id and status = 'PROCESSING';
  return true;
end;
$$;

-- Only the application server, after current-password reauthentication, can call
-- this function. Every conflict is checked before the first destructive statement.
create function public.permanently_delete_soft_deleted_imports(p_import_ids uuid[], p_actor_user_id uuid)
returns integer language plpgsql security definer set search_path = pg_catalog, public as $$
declare import_id_value uuid; eligible_import_id uuid; change_row public.data_import_changes%rowtype; current_metric public.commercial_metrics%rowtype; previous_metric public.commercial_metrics%rowtype; pending_import_ids uuid[]; deleted_count integer := 0;
begin
  if p_actor_user_id is null then raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501'; end if;
  if p_import_ids is null or cardinality(p_import_ids) = 0 then raise exception 'Selecione ao menos uma importação.' using errcode = '22023'; end if;
  if (select count(*) from public.data_imports where id = any(p_import_ids)) <> cardinality(p_import_ids) then
    raise exception 'Uma importação selecionada não foi encontrada.' using errcode = 'P0002';
  end if;
  pending_import_ids := p_import_ids;
  -- Unwind only an import whose complete after-state matches the current facts.
  -- This derives A -> B -> C ordering from commercial state, not import timestamps.
  while cardinality(pending_import_ids) > 0 loop
    eligible_import_id := null;
    for import_id_value in select unnest(pending_import_ids) loop
      if not exists (select 1 from public.data_imports where id = import_id_value and deleted_at is not null) then raise exception 'Esta importação precisa estar na Lixeira antes de ser excluída permanentemente.' using errcode = '22023'; end if;
      if not (select reversal_tracking_complete from public.data_imports where id = import_id_value) then raise exception 'Esta importação foi criada antes do histórico de reversão e não pode ter seus dados revertidos automaticamente.' using errcode = '22023'; end if;
      if not exists (
        select 1
        from public.data_import_changes candidate_change
        left join public.commercial_metrics candidate_metric on candidate_metric.id = candidate_change.metric_id
        where candidate_change.import_id = import_id_value
          and (candidate_metric.id is null or public.commercial_metric_reversal_state(candidate_metric) is distinct from candidate_change.after_data)
      ) then
        eligible_import_id := import_id_value;
        exit;
      end if;
    end loop;
    if eligible_import_id is null then
      raise exception 'Esta importação possui dados que foram alterados por uma importação posterior e não pode ser revertida automaticamente.' using errcode = '23505';
    end if;
    for change_row in select * from public.data_import_changes where import_id = eligible_import_id order by created_at desc, id desc loop
      select * into current_metric from public.commercial_metrics where id = change_row.metric_id for update;
      if not found or public.commercial_metric_reversal_state(current_metric) is distinct from change_row.after_data then
        raise exception 'Esta importação possui dados que foram alterados por uma importação posterior e não pode ser revertida automaticamente.' using errcode = '23505';
      end if;
      if change_row.operation = 'CREATED' then
        delete from public.commercial_metrics where id = change_row.metric_id;
      else
        select * into previous_metric from jsonb_populate_record(null::public.commercial_metrics, change_row.before_data);
        update public.commercial_metrics set store_id = previous_metric.store_id, metric_date = previous_metric.metric_date,
          revenue = previous_metric.revenue, target_revenue = previous_metric.target_revenue,
          revenue_last_year = previous_metric.revenue_last_year, average_ticket = previous_metric.average_ticket,
          transaction_count = previous_metric.transaction_count, product_sales = previous_metric.product_sales,
          data_import_id = previous_metric.data_import_id where id = change_row.metric_id;
      end if;
    end loop;
    delete from public.data_import_errors where import_id = eligible_import_id;
    delete from public.data_import_changes where import_id = eligible_import_id;
    delete from public.change_history where entity_type = 'data_import' and entity_id = eligible_import_id;
    delete from public.data_imports where id = eligible_import_id and deleted_at is not null;
    if not found then raise exception 'A importação não pôde ser excluída permanentemente.' using errcode = 'P0002'; end if;
    pending_import_ids := array_remove(pending_import_ids, eligible_import_id);
    deleted_count := deleted_count + 1;
  end loop;
  return deleted_count;
end;
$$;

-- Preserve the already-applied implementation as an internal compatibility path
-- and route aggregate fixes/imports through the corrective dispatcher.
alter function public.permanently_delete_soft_deleted_records(jsonb, uuid)
  rename to permanently_delete_soft_deleted_records_legacy;

create function public.permanently_delete_soft_deleted_records(p_items jsonb, p_actor_user_id uuid)
returns integer language plpgsql security definer set search_path = pg_catalog, public as $$
declare item jsonb; item_id uuid; item_type text; remaining jsonb := '[]'::jsonb; audits jsonb := '[]'::jsonb; imports uuid[] := array[]::uuid[]; action_parents uuid[] := array[]::uuid[]; checklist_parents uuid[] := array[]::uuid[]; owned_action_tasks uuid[] := array[]::uuid[]; owned_checklist_items uuid[] := array[]::uuid[]; deleted_count integer := 0;
begin
  if p_actor_user_id is null then raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Selecione ao menos um item.' using errcode = '22023'; end if;
  -- Audits must go first when a selected checklist owns them; the legacy function
  -- retains its complete validation for this independent aggregate.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type = 'audit' then audits := audits || jsonb_build_array(item); end if;
    if item_type = 'action_plan' then action_parents := array_append(action_parents, item_id); end if;
    if item_type = 'checklist_template' then checklist_parents := array_append(checklist_parents, item_id); end if;
  end loop;
  select coalesce(array_agg(id), array[]::uuid[]) into owned_action_tasks from public.action_plan_tasks where action_plan_id = any(action_parents);
  select coalesce(array_agg(id), array[]::uuid[]) into owned_checklist_items from public.checklist_template_items where checklist_template_id = any(checklist_parents);
  if jsonb_array_length(audits) > 0 then deleted_count := deleted_count + public.permanently_delete_soft_deleted_records_legacy(audits, p_actor_user_id); end if;
  -- Checklists and actions own all of their internal children, even if children
  -- were never placed in the trash. Documents and non-selected/active audits still block.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type = 'action_plan' then
      if not exists (select 1 from public.action_plans where id = item_id and deleted_at is not null) then raise exception 'Este item precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023'; end if;
      if exists (select 1 from public.documents where action_plan_id = item_id) then raise exception 'Esta ação possui documentos relacionados.' using errcode = '23503'; end if;
      delete from public.change_history where entity_type = 'action_plan_task' and entity_id in (select id from public.action_plan_tasks where action_plan_id = item_id);
      delete from public.action_plan_tasks where action_plan_id = item_id;
      delete from public.change_history where entity_type = 'action_plan' and entity_id = item_id;
      delete from public.action_plans where id = item_id and deleted_at is not null;
      if not found then raise exception 'Um item não pôde ser excluído permanentemente.' using errcode = 'P0002'; end if;
      deleted_count := deleted_count + 1;
    elsif item_type = 'checklist_template' then
      if not exists (select 1 from public.checklist_templates where id = item_id and deleted_at is not null) then raise exception 'Este item precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023'; end if;
      if exists (select 1 from public.audits child where child.checklist_template_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'audit' and selected->>'entity_id' = child.id::text))) then raise exception 'Este checklist possui auditorias relacionadas que precisam estar na Lixeira e selecionadas.' using errcode = '23503'; end if;
      delete from public.change_history where entity_type = 'checklist_template_item' and entity_id in (select id from public.checklist_template_items where checklist_template_id = item_id);
      delete from public.checklist_template_items where checklist_template_id = item_id;
      delete from public.change_history where entity_type = 'checklist_template' and entity_id = item_id;
      delete from public.checklist_templates where id = item_id and deleted_at is not null;
      if not found then raise exception 'Um item não pôde ser excluído permanentemente.' using errcode = 'P0002'; end if;
      deleted_count := deleted_count + 1;
    elsif item_type = 'data_import' then
      imports := array_append(imports, item_id);
    end if;
  end loop;
  if cardinality(imports) > 0 then deleted_count := deleted_count + public.permanently_delete_soft_deleted_imports(imports, p_actor_user_id); end if;
  -- Everything not handled above keeps the previously deployed dependency rules.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type in ('audit', 'action_plan', 'checklist_template', 'data_import') then
      continue;
    elsif item_type = 'action_plan_task' and not (item_id = any(owned_action_tasks)) then
      remaining := remaining || jsonb_build_array(item);
    elsif item_type = 'checklist_template_item' and not (item_id = any(owned_checklist_items)) then
      remaining := remaining || jsonb_build_array(item);
    elsif item_type not in ('action_plan_task', 'checklist_template_item') then
      remaining := remaining || jsonb_build_array(item);
    end if;
  end loop;
  if jsonb_array_length(remaining) > 0 then deleted_count := deleted_count + public.permanently_delete_soft_deleted_records_legacy(remaining, p_actor_user_id); end if;
  return deleted_count;
end;
$$;

revoke all on function public.apply_data_import_metric(uuid, uuid, date, numeric, numeric, numeric, numeric, integer, numeric) from public, anon;
grant execute on function public.apply_data_import_metric(uuid, uuid, date, numeric, numeric, numeric, numeric, integer, numeric) to authenticated;
revoke all on function public.commercial_metric_reversal_state(public.commercial_metrics) from public, anon, authenticated;
revoke all on function public.finalize_data_import(uuid, integer, integer, integer, public.data_import_status) from public, anon;
grant execute on function public.finalize_data_import(uuid, integer, integer, integer, public.data_import_status) to authenticated;
revoke all on function public.abort_data_import(uuid, text) from public, anon;
grant execute on function public.abort_data_import(uuid, text) to authenticated;
revoke all on function public.prevent_unverified_import_tracking() from public, anon, authenticated;
revoke all on function public.permanently_delete_soft_deleted_imports(uuid[], uuid) from public, anon, authenticated;
grant execute on function public.permanently_delete_soft_deleted_imports(uuid[], uuid) to service_role;
revoke all on function public.permanently_delete_soft_deleted_records(jsonb, uuid) from public, anon, authenticated;
grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role;

commit;
