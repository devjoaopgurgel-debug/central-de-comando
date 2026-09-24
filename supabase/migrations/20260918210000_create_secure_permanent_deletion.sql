begin;

-- This API is intentionally unavailable to browser roles. The application
-- server reauthenticates the current user and calls it with its secret key.
create function public.permanently_delete_soft_deleted_records(
  p_items jsonb,
  p_actor_user_id uuid
)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  item jsonb;
  item_type text;
  item_id uuid;
  seen text[] := array[]::text[];
  is_deleted boolean;
  deleted_count integer := 0;
begin
  if p_actor_user_id is null then
    raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Selecione ao menos um item.' using errcode = '22023';
  end if;

  -- Validate every item before any destructive statement runs.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type';
    begin
      item_id := (item->>'entity_id')::uuid;
    exception when invalid_text_representation then
      raise exception 'Um item selecionado possui identificador inválido.' using errcode = '22023';
    end;
    if item_type not in ('store', 'action_plan', 'action_plan_task', 'checklist_template', 'checklist_template_item', 'audit', 'field_visit', 'maintenance_request', 'supplier', 'supplier_category', 'action_category', 'checklist_category', 'responsible', 'visit_type', 'maintenance_type', 'document_category') then
      raise exception 'Tipo de item inválido.' using errcode = '22023';
    end if;
    if (item_type || ':' || item_id::text) = any(seen) then
      raise exception 'A seleção contém o mesmo item mais de uma vez.' using errcode = '22023';
    end if;
    seen := array_append(seen, item_type || ':' || item_id::text);
    is_deleted := null;
    case item_type
      when 'store' then select deleted_at is not null into is_deleted from public.stores where id = item_id;
      when 'action_plan' then select deleted_at is not null into is_deleted from public.action_plans where id = item_id;
      when 'action_plan_task' then select deleted_at is not null into is_deleted from public.action_plan_tasks where id = item_id;
      when 'checklist_template' then select deleted_at is not null into is_deleted from public.checklist_templates where id = item_id;
      when 'checklist_template_item' then select deleted_at is not null into is_deleted from public.checklist_template_items where id = item_id;
      when 'audit' then select deleted_at is not null into is_deleted from public.audits where id = item_id;
      when 'field_visit' then select deleted_at is not null into is_deleted from public.field_visits where id = item_id;
      when 'maintenance_request' then select deleted_at is not null into is_deleted from public.maintenance_requests where id = item_id;
      when 'supplier' then select deleted_at is not null into is_deleted from public.suppliers where id = item_id;
      when 'supplier_category' then select deleted_at is not null into is_deleted from public.supplier_categories where id = item_id;
      when 'action_category' then select deleted_at is not null into is_deleted from public.action_categories where id = item_id;
      when 'checklist_category' then select deleted_at is not null into is_deleted from public.checklist_categories where id = item_id;
      when 'responsible' then select deleted_at is not null into is_deleted from public.responsibles where id = item_id;
      when 'visit_type' then select deleted_at is not null into is_deleted from public.visit_types where id = item_id;
      when 'maintenance_type' then select deleted_at is not null into is_deleted from public.maintenance_types where id = item_id;
      when 'document_category' then select deleted_at is not null into is_deleted from public.document_categories where id = item_id;
    end case;
    if is_deleted is null then raise exception 'Um item selecionado não foi encontrado.' using errcode = 'P0002'; end if;
    if is_deleted is false then raise exception 'Este item precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023'; end if;
  end loop;

  -- A child blocks its parent only when active or absent from this validated batch.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type = 'store' then
      if exists (select 1 from public.commercial_metrics where store_id = item_id) then
        raise exception 'Esta unidade possui histórico comercial e não pode ser excluída permanentemente.' using errcode = '23503';
      end if;
      if exists (select 1 from public.documents where store_id = item_id) then
        raise exception 'Esta unidade possui registros relacionados e não pode ser excluída permanentemente.' using errcode = '23503';
      end if;
      if exists (select 1 from public.action_plans child where child.store_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'action_plan' and selected->>'entity_id' = child.id::text)))
        or exists (select 1 from public.audits child where child.store_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'audit' and selected->>'entity_id' = child.id::text)))
        or exists (select 1 from public.field_visits child where child.store_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'field_visit' and selected->>'entity_id' = child.id::text)))
        or exists (select 1 from public.maintenance_requests child where child.store_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'maintenance_request' and selected->>'entity_id' = child.id::text))) then
        raise exception 'Esta unidade possui registros relacionados que precisam estar na Lixeira e selecionados.' using errcode = '23503';
      end if;
    elsif item_type = 'action_plan' then
      if exists (select 1 from public.documents where action_plan_id = item_id) then raise exception 'Esta ação possui documentos relacionados.' using errcode = '23503'; end if;
      if exists (select 1 from public.action_plan_tasks where action_plan_id = item_id and deleted_at is null) then raise exception 'Esta ação possui tarefas ativas.' using errcode = '23503'; end if;
    elsif item_type = 'audit' then
      if exists (select 1 from public.documents where audit_id = item_id) then raise exception 'Esta auditoria possui documentos relacionados.' using errcode = '23503'; end if;
    elsif item_type = 'checklist_template' then
      if exists (select 1 from public.audits child where child.checklist_template_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'audit' and selected->>'entity_id' = child.id::text))) then raise exception 'Este checklist possui auditorias relacionadas que precisam estar na Lixeira e selecionadas.' using errcode = '23503'; end if;
      if exists (select 1 from public.checklist_template_items where checklist_template_id = item_id and deleted_at is null) then raise exception 'Este checklist possui itens ativos.' using errcode = '23503'; end if;
    elsif item_type = 'field_visit' and exists (select 1 from public.documents where field_visit_id = item_id) then
      raise exception 'Esta visita possui documentos relacionados.' using errcode = '23503';
    elsif item_type = 'maintenance_request' and exists (select 1 from public.documents where maintenance_request_id = item_id) then
      raise exception 'Esta manutenção possui documentos relacionados.' using errcode = '23503';
    elsif item_type = 'supplier' and exists (select 1 from public.maintenance_requests child where child.supplier_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'maintenance_request' and selected->>'entity_id' = child.id::text))) then
      raise exception 'Este fornecedor possui manutenções relacionadas que precisam estar na Lixeira e selecionadas.' using errcode = '23503';
    elsif item_type = 'supplier_category' and exists (select 1 from public.suppliers child where child.supplier_category_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'supplier' and selected->>'entity_id' = child.id::text))) then
      raise exception 'Esta categoria possui fornecedores relacionados que precisam estar na Lixeira e selecionados.' using errcode = '23503';
    elsif item_type = 'document_category' and exists (select 1 from public.documents where document_category_id = item_id) then
      raise exception 'Esta categoria possui documentos relacionados.' using errcode = '23503';
    elsif item_type = 'visit_type' and exists (select 1 from public.field_visits child where child.visit_type_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'field_visit' and selected->>'entity_id' = child.id::text))) then
      raise exception 'Este tipo possui visitas relacionadas que precisam estar na Lixeira e selecionadas.' using errcode = '23503';
    elsif item_type = 'maintenance_type' and exists (select 1 from public.maintenance_requests child where child.maintenance_type_id = item_id and (child.deleted_at is null or not exists (select 1 from jsonb_array_elements(p_items) selected where selected->>'entity_type' = 'maintenance_request' and selected->>'entity_id' = child.id::text))) then
      raise exception 'Este tipo possui manutenções relacionadas que precisam estar na Lixeira e selecionadas.' using errcode = '23503';
    end if;
  end loop;

  -- Deterministic first phase: explicitly selected children always go first.
  -- This makes parent + child selections independent from JSON order.
  for item in select value from jsonb_array_elements(p_items) loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type = 'action_plan_task' then
      delete from public.change_history where entity_type = 'action_plan_task' and entity_id = item_id;
      delete from public.action_plan_tasks where id = item_id and deleted_at is not null;
      if not found then raise exception 'Um item não pôde ser excluído permanentemente.' using errcode = 'P0002'; end if;
      deleted_count := deleted_count + 1;
    elsif item_type = 'checklist_template_item' then
      delete from public.change_history where entity_type = 'checklist_template_item' and entity_id = item_id;
      delete from public.checklist_template_items where id = item_id and deleted_at is not null;
      if not found then raise exception 'Um item não pôde ser excluído permanentemente.' using errcode = 'P0002'; end if;
      deleted_count := deleted_count + 1;
    end if;
  end loop;

  -- Fixed topological order: JSON input order never controls deletion order.
  -- Parent cleanup only sees soft-deleted children still present after phase 1.
  for item in
    select value
    from jsonb_array_elements(p_items)
    order by case value->>'entity_type'
      when 'action_plan_task' then 10
      when 'checklist_template_item' then 10
      when 'audit' then 20
      when 'field_visit' then 21
      when 'maintenance_request' then 22
      when 'action_plan' then 23
      when 'supplier' then 24
      when 'checklist_template' then 30
      when 'supplier_category' then 40
      when 'visit_type' then 40
      when 'maintenance_type' then 40
      when 'document_category' then 40
      when 'action_category' then 40
      when 'checklist_category' then 40
      when 'responsible' then 40
      when 'store' then 50
      else 60
    end
  loop
    item_type := item->>'entity_type'; item_id := (item->>'entity_id')::uuid;
    if item_type in ('action_plan_task', 'checklist_template_item') then continue; end if;
    -- Explicit owned-child deletion. No DELETE ... CASCADE is used.
    if item_type = 'action_plan' then
      delete from public.change_history where entity_type = 'action_plan_task' and entity_id in (select id from public.action_plan_tasks where action_plan_id = item_id and deleted_at is not null);
      delete from public.action_plan_tasks where action_plan_id = item_id and deleted_at is not null;
    end if;
    if item_type = 'audit' then
      delete from public.change_history where entity_type = 'audit_item' and entity_id in (select id from public.audit_items where audit_id = item_id);
      delete from public.audit_items where audit_id = item_id;
    end if;
    if item_type = 'checklist_template' then
      delete from public.change_history where entity_type = 'checklist_template_item' and entity_id in (select id from public.checklist_template_items where checklist_template_id = item_id and deleted_at is not null);
      delete from public.checklist_template_items where checklist_template_id = item_id and deleted_at is not null;
    end if;
    if item_type = 'maintenance_request' then delete from public.maintenance_updates where maintenance_request_id = item_id; end if;
    delete from public.change_history where entity_type = item_type and entity_id = item_id;
    case item_type
      when 'store' then delete from public.stores where id = item_id and deleted_at is not null;
      when 'action_plan' then delete from public.action_plans where id = item_id and deleted_at is not null;
      when 'action_plan_task' then delete from public.action_plan_tasks where id = item_id and deleted_at is not null;
      when 'checklist_template' then delete from public.checklist_templates where id = item_id and deleted_at is not null;
      when 'checklist_template_item' then delete from public.checklist_template_items where id = item_id and deleted_at is not null;
      when 'audit' then delete from public.audits where id = item_id and deleted_at is not null;
      when 'field_visit' then delete from public.field_visits where id = item_id and deleted_at is not null;
      when 'maintenance_request' then delete from public.maintenance_requests where id = item_id and deleted_at is not null;
      when 'supplier' then delete from public.suppliers where id = item_id and deleted_at is not null;
      when 'supplier_category' then delete from public.supplier_categories where id = item_id and deleted_at is not null;
      when 'action_category' then delete from public.action_categories where id = item_id and deleted_at is not null;
      when 'checklist_category' then delete from public.checklist_categories where id = item_id and deleted_at is not null;
      when 'responsible' then delete from public.responsibles where id = item_id and deleted_at is not null;
      when 'visit_type' then delete from public.visit_types where id = item_id and deleted_at is not null;
      when 'maintenance_type' then delete from public.maintenance_types where id = item_id and deleted_at is not null;
      when 'document_category' then delete from public.document_categories where id = item_id and deleted_at is not null;
    end case;
    if not found then raise exception 'Um item não pôde ser excluído permanentemente.' using errcode = 'P0002'; end if;
    deleted_count := deleted_count + 1;
  end loop;
  return deleted_count;
end;
$$;

create function public.permanently_delete_soft_deleted_document(
  p_document_id uuid,
  p_actor_user_id uuid
)
returns text
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare file_path_value text;
begin
  if p_actor_user_id is null then raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501'; end if;
  select file_path into file_path_value from public.documents where id = p_document_id and deleted_at is not null;
  if file_path_value is null then raise exception 'Este documento precisa estar na Lixeira antes de ser excluído permanentemente.' using errcode = '22023'; end if;
  delete from public.change_history where entity_type = 'document' and entity_id = p_document_id;
  delete from public.documents where id = p_document_id and deleted_at is not null;
  return file_path_value;
end;
$$;

create function public.purge_change_history_events(
  p_event_ids uuid[] default null,
  p_clear_all boolean default false,
  p_actor_user_id uuid default null
)
returns bigint
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare affected_rows bigint := 0;
begin
  if p_actor_user_id is null then raise exception 'Identidade do usuário responsável é obrigatória.' using errcode = '42501'; end if;
  if not p_clear_all and (p_event_ids is null or cardinality(p_event_ids) = 0) then raise exception 'Selecione eventos para limpar.' using errcode = '22023'; end if;
  if p_clear_all then delete from public.change_history; else delete from public.change_history where id = any(p_event_ids); end if;
  get diagnostics affected_rows = row_count;
  return affected_rows;
end;
$$;

revoke all on function public.permanently_delete_soft_deleted_records(jsonb, uuid) from public, anon, authenticated;
revoke all on function public.permanently_delete_soft_deleted_document(uuid, uuid) from public, anon, authenticated;
revoke all on function public.purge_change_history_events(uuid[], boolean, uuid) from public, anon, authenticated;
grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role;
grant execute on function public.permanently_delete_soft_deleted_document(uuid, uuid) to service_role;
grant execute on function public.purge_change_history_events(uuid[], boolean, uuid) to service_role;

commit;
