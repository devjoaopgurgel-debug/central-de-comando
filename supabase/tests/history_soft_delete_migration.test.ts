import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(new URL("../migrations/20260918200000_create_history_and_soft_delete.sql", import.meta.url)),
  "utf8",
);

describe("migration de histórico e exclusão reversível", () => {
  it("adiciona soft delete apenas às entidades administrativas e operacionais", () => {
    for (const table of ["stores", "action_plans", "audits", "field_visits", "maintenance_requests", "documents", "suppliers", "checklist_templates"]) {
      expect(migration).toContain(`alter table public.${table} add column deleted_at timestamptz`);
    }
    expect(migration).not.toContain("alter table public.commercial_metrics add column deleted_at");
    expect(migration).not.toContain("alter table public.data_imports add column deleted_at");
  });

  it("registra somente alterações administrativas e impede delete físico pelo app", () => {
    expect(migration).toContain("create table public.change_history");
    expect(migration).toContain("'VERSION_RESTORED'");
    expect(migration).toContain("revoke delete on table public.stores");
    expect(migration).toContain("create function public.soft_delete_record");
    expect(migration).toContain("create function public.restore_soft_deleted_record");
    expect(migration).toContain("grant select on table public.change_history to authenticated");
    expect(migration).not.toContain("grant select, insert on table public.change_history to authenticated");
    expect(migration).toContain("security definer");
    expect(migration).toContain("revoke all on function public.record_change_history() from public, anon, authenticated");
  });

  it("mantém restauração de versão limitada a campos permitidos", () => {
    expect(migration).toContain("create function public.restore_history_version");
    expect(migration).toContain("when 'action_plan' then update public.action_plans");
    expect(migration).toContain("when 'document' then update public.documents");
    expect(migration).not.toContain("when 'commercial_metric'");
    expect(migration).toContain("perform set_config('app.reverted_from_history_id', p_history_id::text, true)");
    expect(migration).toContain("reverted_from_history_id");
    const maintenanceRestore = migration.match(/when 'maintenance_request' then update public\.maintenance_requests set[^;]+;/)?.[0] ?? "";
    for (const field of [
      "supplier_id",
      "supplier_name",
      "status",
      "completed_at",
      "resolution",
      "final_cost",
      "maintenance_type_id",
      "store_id",
    ]) {
      expect(maintenanceRestore).not.toContain(field);
    }
    for (const field of ["title", "description", "priority", "responsible_name", "due_date", "estimated_cost"]) {
      expect(maintenanceRestore).toContain(field);
    }
  });

  it("audita itens de auditoria sem colocá-los na lixeira ou no rollback", () => {
    expect(migration).toContain("'audit_item'");
    expect(migration).toContain("create trigger audit_items_history after update on public.audit_items");
    expect(migration).not.toContain("alter table public.audit_items add column deleted_at");
    expect(migration).not.toContain("when 'audit_item' then update");
  });

  it("vincula a versão restaurada e limpa o contexto transitório após o uso", () => {
    expect(migration).toContain("perform set_config('app.history_action', 'VERSION_RESTORED', true)");
    expect(migration).toContain("perform set_config('app.reverted_from_history_id', p_history_id::text, true)");
    expect(migration.match(/perform set_config\('app\.history_action', '', true\)/g)).toHaveLength(3);
    expect(migration.match(/perform set_config\('app\.reverted_from_history_id', '', true\)/g)).toHaveLength(3);
  });

  it("concede as três RPCs somente para authenticated", () => {
    expect(migration).toContain("revoke all on function public.soft_delete_record(text, uuid), public.restore_soft_deleted_record(text, uuid), public.restore_history_version(uuid) from public, anon");
    expect(migration).toContain("grant execute on function public.soft_delete_record(text, uuid), public.restore_soft_deleted_record(text, uuid), public.restore_history_version(uuid) to authenticated");
    expect(migration).not.toContain("grant execute on function public.restore_history_version(uuid) to anon");
    expect(migration).not.toContain("grant execute on function public.restore_history_version(uuid) to public");
  });

  it("preserva o resultado do UPDATE antes dos PERFORMs de limpeza", () => {
    const restoreFunction = migration.match(/create function public\.restore_history_version[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(restoreFunction).toContain("restored boolean := false");
    expect(restoreFunction).toContain("restored := found");
    expect(restoreFunction).toContain("return restored");
    expect(restoreFunction.indexOf("restored := found")).toBeLessThan(
      restoreFunction.lastIndexOf("perform set_config('app.history_action', '', true)"),
    );
  });

  it("usa ROW_COUNT para o retorno das RPCs de exclusão e restauração dinâmicas", () => {
    const softDelete = migration.match(/create function public\.soft_delete_record[\s\S]+?\n\$\$;/)?.[0] ?? "";
    const restoreDeleted = migration.match(/create function public\.restore_soft_deleted_record[\s\S]+?\n\$\$;/)?.[0] ?? "";

    for (const fn of [softDelete, restoreDeleted]) {
      expect(fn).toContain("affected_rows bigint := 0");
      expect(fn).toContain("get diagnostics affected_rows = row_count");
      expect(fn).toContain("return affected_rows > 0");
      expect(fn).not.toContain("return found");
    }

    expect(softDelete).toContain("where id = $1 and deleted_at is null");
    expect(restoreDeleted).toContain("where id = $1 and deleted_at is not null");
  });
});
