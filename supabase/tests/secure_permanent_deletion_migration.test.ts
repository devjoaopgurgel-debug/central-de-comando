import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(fileURLToPath(new URL("../migrations/20260918210000_create_secure_permanent_deletion.sql", import.meta.url)), "utf8");

describe("migration de exclusão permanente segura", () => {
  it("mantém as RPCs privilegiadas, fechadas e exclusivas ao service_role", () => {
    expect(migration).toContain("create function public.permanently_delete_soft_deleted_records");
    expect(migration).toContain("security definer");
    expect(migration).toContain("set search_path = pg_catalog, public");
    expect(migration).toContain("revoke all on function public.permanently_delete_soft_deleted_records(jsonb, uuid) from public, anon, authenticated");
    expect(migration).toContain("grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role");
    expect(migration).not.toContain("grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to authenticated");
    expect(migration).not.toContain("cascade");
  });
  it("valida lote inteiro antes de qualquer exclusão", () => {
    expect(migration).toContain("Validate every item before any destructive statement runs");
    expect(migration).toContain("A seleção contém o mesmo item mais de uma vez.");
    expect(migration).toContain("Este item precisa estar na Lixeira antes de ser excluído permanentemente.");
    expect(migration.indexOf("Validate every item")).toBeLessThan(migration.indexOf("Explicit owned-child deletion"));
    expect(migration).toContain("if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then");
  });
  it("protege dependências e nunca toca métricas ou importações", () => {
    for (const dependency of ["commercial_metrics", "action_plan_tasks", "audit_items", "maintenance_updates", "checklist_template_items", "documents"]) expect(migration).toContain(dependency);
    expect(migration).toContain("Esta unidade possui histórico comercial");
    expect(migration).not.toContain("delete from public.commercial_metrics");
    expect(migration).not.toContain("delete from public.data_imports");
  });
  it("separa limpeza de atividade e exclusão de documento", () => {
    expect(migration).toContain("create function public.permanently_delete_soft_deleted_document");
    expect(migration).toContain("returns text");
    expect(migration).toContain("create function public.purge_change_history_events");
    expect(migration).toContain("delete from public.change_history");
    expect(migration).toContain("grant execute on function public.purge_change_history_events(uuid[], boolean, uuid) to service_role");
  });
  it("ordena filhos selecionados antes dos pais sem depender da ordem do JSON", () => {
    expect(migration).toContain("Deterministic first phase: explicitly selected children always go first.");
    expect(migration).toContain("if item_type in ('action_plan_task', 'checklist_template_item') then continue; end if;");
    expect(migration).toContain("delete from public.action_plan_tasks where action_plan_id = item_id and deleted_at is not null;");
    expect(migration).toContain("delete from public.checklist_template_items where checklist_template_id = item_id and deleted_at is not null;");
    expect(migration.indexOf("Deterministic first phase")).toBeLessThan(migration.indexOf("Fixed topological order"));
  });
  it("limpa os snapshots de histórico das entidades e filhos removidos", () => {
    expect(migration).toContain("delete from public.change_history where entity_type = 'action_plan_task'");
    expect(migration).toContain("delete from public.change_history where entity_type = 'checklist_template_item'");
    expect(migration).toContain("delete from public.change_history where entity_type = 'audit_item'");
    expect(migration).toContain("delete from public.change_history where entity_type = item_type and entity_id = item_id;");
    expect(migration).toContain("delete from public.change_history where entity_type = 'document' and entity_id = p_document_id;");
  });
  it("permite filhos soft-deleted selecionados e bloqueia filhos ativos ou ausentes", () => {
    expect(migration).toContain("selected->>'entity_type' = 'action_plan'");
    expect(migration).toContain("selected->>'entity_type' = 'audit'");
    expect(migration).toContain("selected->>'entity_type' = 'field_visit'");
    expect(migration).toContain("selected->>'entity_type' = 'maintenance_request'");
    expect(migration).toContain("selected->>'entity_type' = 'supplier'");
    expect(migration).toContain("child.deleted_at is null or not exists");
    expect(migration).toContain("select 1 from public.documents where store_id = item_id");
    expect(migration).toContain("select 1 from public.commercial_metrics where store_id = item_id");
  });
  it("usa prioridade topológica fixa em vez da ordem do JSON", () => {
    expect(migration).toContain("Fixed topological order: JSON input order never controls deletion order.");
    const priority = migration.match(/order by case value->>'entity_type'[\s\S]+?else 60[\s\S]+?end/)?.[0] ?? "";
    expect(priority).toContain("when 'audit' then 20");
    expect(priority).toContain("when 'maintenance_request' then 22");
    expect(priority).toContain("when 'supplier' then 24");
    expect(priority).toContain("when 'checklist_template' then 30");
    expect(priority).toContain("when 'store' then 50");
  });
});
