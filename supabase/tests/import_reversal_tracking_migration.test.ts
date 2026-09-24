import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  fileURLToPath(
    new URL(
      "../migrations/20260918220000_add_import_reversal_tracking.sql",
      import.meta.url,
    ),
  ),
  "utf8",
);

describe("migration corretiva de exclusão e reversão de importações", () => {
  it("cria uma trilha antes/depois sem permitir gravação direta pelo navegador", () => {
    expect(migration).toContain("create table public.data_import_changes");
    expect(migration).toContain("operation text not null check (operation in ('CREATED', 'UPDATED'))");
    expect(migration).toContain("before_data jsonb");
    expect(migration).toContain("after_data jsonb not null");
    expect(migration).toContain("revoke all on table public.data_import_changes from public, anon, authenticated");
    expect(migration).toContain("create function public.apply_data_import_metric");
    expect(migration).toContain("security definer");
  });

  it("registra CREATED e UPDATED com snapshots efetivamente salvos", () => {
    const apply = migration.match(/create function public\.apply_data_import_metric[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(apply).toContain("select * into previous_metric from public.commercial_metrics");
    expect(apply).toContain("operation_value := 'UPDATED'");
    expect(apply).toContain("operation_value := 'CREATED'");
    expect(apply).toContain("public.commercial_metric_reversal_state(previous_metric)");
    expect(apply).toContain("public.commercial_metric_reversal_state(saved_metric)");
    expect(apply).toContain("data_import_changes");
    expect(migration).toContain("create function public.finalize_data_import");
    expect(migration).toContain("change_count <> p_inserted_rows + p_updated_rows");
    expect(migration).toContain("create function public.prevent_unverified_import_tracking");
    expect(migration).toContain("A trilha de reversão só pode ser concluída pelo processamento da importação.");
  });

  it("usa estado comercial canônico e ignora timestamps ao detectar conflito", () => {
    const state = migration.match(/create function public\.commercial_metric_reversal_state[\s\S]+?\n\$\$;/)?.[0] ?? "";
    for (const field of ["id", "store_id", "metric_date", "revenue", "target_revenue", "revenue_last_year", "average_ticket", "transaction_count", "product_sales", "data_import_id"]) {
      expect(state).toContain(`'${field}'`);
    }
    expect(state).not.toContain("updated_at");
    expect(state).not.toContain("created_at");
  });

  it("bloqueia importação antiga e alteração comercial posterior sem falso conflito por updated_at", () => {
    const hardDelete = migration.match(/create function public\.permanently_delete_soft_deleted_imports[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(hardDelete).toContain("reversal_tracking_complete");
    expect(hardDelete).toContain("Esta importação foi criada antes do histórico de reversão e não pode ter seus dados revertidos automaticamente.");
    expect(hardDelete).toContain("public.commercial_metric_reversal_state(current_metric) is distinct from change_row.after_data");
    expect(hardDelete).toContain("Esta importação possui dados que foram alterados por uma importação posterior e não pode ser revertida automaticamente.");
    expect(hardDelete.indexOf("commercial_metric_reversal_state(current_metric) is distinct")).toBeLessThan(hardDelete.indexOf("delete from public.commercial_metrics"));
  });

  it("reverte CREATED removendo a métrica e UPDATED restaurando todos os fatos inclusive nulos", () => {
    expect(migration).toContain("if change_row.operation = 'CREATED' then");
    expect(migration).toContain("delete from public.commercial_metrics where id = change_row.metric_id");
    expect(migration).toContain("jsonb_populate_record(null::public.commercial_metrics, change_row.before_data)");
    expect(migration).toContain("target_revenue = previous_metric.target_revenue");
    expect(migration).toContain("revenue_last_year = previous_metric.revenue_last_year");
    expect(migration).toContain("average_ticket = previous_metric.average_ticket");
    expect(migration).toContain("product_sales = previous_metric.product_sales");
  });

  it("inclui importações na lixeira e mantém soft delete/restauração sem alterar métricas", () => {
    expect(migration).toContain("add column deleted_at timestamptz");
    expect(migration).toContain("when 'data_import' then 'data_imports'");
    expect(migration).toContain("union all select 'data_import'");
    expect(migration).toContain("delete from public.data_import_errors where import_id = eligible_import_id");
    expect(migration).toContain("delete from public.data_import_changes where import_id = eligible_import_id");
  });

  it("trata checklist e ação como agregados e remove todos os filhos internos explicitamente", () => {
    const dispatcher = migration.match(/create function public\.permanently_delete_soft_deleted_records\(p_items jsonb[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(dispatcher).toContain("delete from public.action_plan_tasks where action_plan_id = item_id;");
    expect(dispatcher).toContain("delete from public.checklist_template_items where checklist_template_id = item_id;");
    expect(dispatcher).toContain("Esta ação possui documentos relacionados.");
    expect(dispatcher).toContain("Este checklist possui auditorias relacionadas que precisam estar na Lixeira e selecionadas.");
    expect(dispatcher).toContain("permanently_delete_soft_deleted_records_legacy");
    expect(dispatcher).not.toContain("cascade");
  });

  it("fecha todas as RPCs de exclusão permanente para service_role", () => {
    expect(migration).toContain("revoke all on function public.permanently_delete_soft_deleted_imports(uuid[], uuid) from public, anon, authenticated");
    expect(migration).toContain("grant execute on function public.permanently_delete_soft_deleted_imports(uuid[], uuid) to service_role");
    expect(migration).toContain("revoke all on function public.permanently_delete_soft_deleted_records(jsonb, uuid) from public, anon, authenticated");
    expect(migration).toContain("grant execute on function public.permanently_delete_soft_deleted_records(jsonb, uuid) to service_role");
  });

  it("desfaz cadeias conforme o estado comercial atual, independente da ordem ou do created_at", () => {
    const hardDelete = migration.match(/create function public\.permanently_delete_soft_deleted_imports[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(hardDelete).toContain("pending_import_ids := p_import_ids");
    expect(hardDelete).toContain("while cardinality(pending_import_ids) > 0 loop");
    expect(hardDelete).toContain("eligible_import_id := null");
    expect(hardDelete).toContain("commercial_metric_reversal_state(candidate_metric) is distinct from candidate_change.after_data");
    expect(hardDelete).toContain("pending_import_ids := array_remove(pending_import_ids, eligible_import_id)");
    expect(hardDelete).not.toContain("select id from public.data_imports where id = any(p_import_ids) order by created_at desc, id desc");
  });

  it("compensa uma importação PROCESSING que falha no meio sem apagar seus erros", () => {
    const abort = migration.match(/create function public\.abort_data_import[\s\S]+?\n\$\$;/)?.[0] ?? "";
    expect(abort).toContain("status = 'PROCESSING'");
    expect(abort).toContain("order by created_at desc, id desc");
    expect(abort).toContain("public.commercial_metric_reversal_state(current_metric)");
    expect(abort).toContain("delete from public.data_import_changes where import_id = p_import_id");
    expect(abort).toContain("status = 'FAILED'");
    expect(abort).toContain("reversal_tracking_complete = true");
    expect(abort).toContain("app.import_reversal_tracking_finalized");
    expect(abort).toContain("completed_at = now()");
    expect(abort).toContain("failure_message = p_failure_message");
    expect(abort).toContain("p_failure_message := 'A importação foi interrompida e seus dados foram revertidos.'");
    expect(abort).not.toContain("delete from public.data_import_errors");
  });

  it("declara o helper canônico como STABLE", () => {
    expect(migration).toContain("returns jsonb language sql stable security invoker set search_path = pg_catalog, public");
    expect(migration).not.toContain("returns jsonb language sql immutable security invoker");
  });
});
