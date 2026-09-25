import { describe, expect, it } from "vitest";

import type { AnalyticsMetric } from "@/modules/commercial/analytics/commercial-analytics";
import type { DataImport } from "@/modules/commercial/domain/data-import";
import {
  dashboardIndicatorsHref,
  dashboardPeriodHref,
} from "@/modules/dashboard/dashboard-links";
import { buildDashboardProjection } from "@/modules/dashboard/dashboard-projection";
import type { AuditWithDetails } from "@/services/audits/audits.service";
import type { DocumentWithStore } from "@/services/documents/documents.service";
import type { Store } from "@/modules/stores/domain/store";

function store(id: string, code: string, isActive = true): Store {
  return {
    address: "Rua Central, 10",
    city: "Fortaleza",
    code,
    created_at: "2026-09-01T10:00:00.000Z",
    deleted_at: null,
    employees_count: 4,
    id,
    is_active: isActive,
    logo_path: null,
    manager_name: "Gerente",
    name: `Loja ${code}`,
    opening_date: "2025-01-01",
    ownership_type: "OWNED",
    state: "CE",
    status: isActive ? "ACTIVE" : "INACTIVE",
    unit_type: "STREET",
    updated_at: "2026-09-01T10:00:00.000Z",
  };
}

const north = store("10000000-0000-4000-8000-000000000001", "NORTE");
const south = store("10000000-0000-4000-8000-000000000002", "SUL");
const east = store("10000000-0000-4000-8000-000000000003", "LESTE");

function audit(
  result: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | null,
  status: AuditWithDetails["status"] = "IN_PROGRESS",
): AuditWithDetails {
  return {
    audit_date: "2026-09-15",
    checklist_template_id: "40000000-0000-4000-8000-000000000001",
    completed_at: null,
    created_at: "2026-09-15T10:00:00.000Z",
    id: "40000000-0000-4000-8000-000000000002",
    items: [
      {
        audit_id: "40000000-0000-4000-8000-000000000002",
        created_at: "2026-09-15T10:00:00.000Z",
        description: null,
        id: "40000000-0000-4000-8000-000000000003",
        is_required: true,
        notes: null,
        result,
        sort_order: 0,
        source_checklist_item_id: null,
        title: "Item",
        updated_at: "2026-09-15T10:00:00.000Z",
      },
    ],
    notes: null,
    responsible_name: "Rubens",
    status,
    store: { code: north.code, id: north.id, name: north.name },
    store_id: north.id,
    template: { id: "40000000-0000-4000-8000-000000000001", name: "Padrão" },
    template_name_snapshot: "Padrão",
    updated_at: "2026-09-15T10:00:00.000Z",
  };
}

function metric(overrides: Partial<AnalyticsMetric> = {}): AnalyticsMetric {
  return {
    average_ticket: null,
    metric_date: "2026-09-10",
    product_sales: null,
    revenue: 100,
    revenue_last_year: null,
    store: { code: north.code, id: north.id, name: north.name },
    store_id: north.id,
    target_revenue: null,
    transaction_count: null,
    ...overrides,
  };
}

function dataImport(
  status: DataImport["status"],
  overrides: Partial<DataImport> = {},
): DataImport {
  return {
    completed_at: "2026-09-15T11:00:00.000Z",
    created_at: "2026-09-15T10:00:00.000Z",
    deleted_at: null,
    failure_message: null,
    id: `20000000-0000-4000-8000-00000000000${overrides.id ?? "1"}`,
    import_type: "COMMERCIAL_METRICS",
    inserted_rows: 10,
    original_file_name: "setembro.xlsx",
    rejected_rows: 0,
    reversal_tracking_complete: true,
    started_at: "2026-09-15T10:00:00.000Z",
    status,
    total_rows: 10,
    updated_rows: 0,
    ...overrides,
  };
}

function document(overrides: Partial<DocumentWithStore> = {}): DocumentWithStore {
  return {
    action_plan_id: null,
    audit_id: null,
    created_at: "2026-09-15T10:00:00.000Z",
    description: null,
    document_category_id: null,
    document_category_name_snapshot: null,
    document_date: null,
    expires_on: "2026-09-14",
    field_visit_id: null,
    file_path: `${north.id}/50000000-0000-4000-8000-000000000001/50000000-0000-4000-8000-000000000002.pdf`,
    file_size_bytes: 512,
    id: "50000000-0000-4000-8000-000000000001",
    is_archived: false,
    maintenance_request_id: null,
    mime_type: "application/pdf",
    original_file_name: "licenca.pdf",
    store: { code: north.code, id: north.id, name: north.name },
    store_id: north.id,
    title: "Licença",
    updated_at: "2026-09-15T10:00:00.000Z",
    ...overrides,
  };
}

describe("buildDashboardProjection", () => {
  it("funciona sem dados e não cria fatos artificiais", () => {
    const projection = buildDashboardProjection([], [], []);

    expect(projection.summary.revenue).toBe(0);
    expect(projection.attention).toEqual([]);
    expect(projection.ranking).toEqual([]);
    expect(projection.lastImport).toBeNull();
  });

  it("reutiliza as agregações comerciais com dados reais do período", () => {
    const projection = buildDashboardProjection(
      [
        metric({ revenue: 100, target_revenue: 125, transaction_count: 4 }),
        metric({
          metric_date: "2026-09-11",
          revenue: 300,
          target_revenue: 375,
          transaction_count: 6,
        }),
      ],
      [north],
      [dataImport("COMPLETED")],
    );

    expect(projection.summary).toMatchObject({
      achievement: 0.8,
      meta: 500,
      revenue: 400,
      ticket: 40,
      transactionCount: 10,
    });
    expect(projection.daily).toHaveLength(2);
  });

  it("identifica somente unidades ativas sem métricas", () => {
    const inactive = store(
      "10000000-0000-4000-8000-000000000004",
      "OESTE",
      false,
    );
    const projection = buildDashboardProjection(
      [metric()],
      [north, south, east, inactive],
      [],
    );

    expect(projection.missingActiveStores.map((item) => item.code)).toEqual([
      "SUL",
      "LESTE",
    ]);
  });

  it("só marca abaixo da meta quando existe uma meta válida e base comparável", () => {
    const projection = buildDashboardProjection(
      [
        metric({ revenue: 80, target_revenue: 100 }),
        metric({
          revenue: 20,
          store: { code: south.code, id: south.id, name: south.name },
          store_id: south.id,
          target_revenue: null,
        }),
      ],
      [north, south],
      [],
    );

    expect(projection.belowTarget.map((item) => item.store.code)).toEqual([
      "NORTE",
    ]);
  });

  it("só marca queda quando LY existe e o crescimento é negativo", () => {
    const projection = buildDashboardProjection(
      [
        metric({ revenue: 80, revenue_last_year: 100 }),
        metric({
          revenue: 20,
          revenue_last_year: null,
          store: { code: south.code, id: south.id, name: south.name },
          store_id: south.id,
        }),
      ],
      [north, south],
      [],
    );

    expect(projection.negativeGrowth.map((item) => item.store.code)).toEqual([
      "NORTE",
    ]);
  });

  it("prioriza falhas, rejeições, ausência de dados, meta e queda", () => {
    const projection = buildDashboardProjection(
      [metric({ revenue: 80, revenue_last_year: 100, target_revenue: 100 })],
      [north, south],
      [
        dataImport("COMPLETED_WITH_ERRORS", { id: "2", rejected_rows: 2 }),
        dataImport("FAILED", { id: "3", completed_at: null }),
      ],
    );

    expect(projection.attention.map((fact) => fact.kind)).toEqual([
      "failed_import",
      "rejected_import",
      "missing_data",
      "below_target",
      "negative_growth",
    ]);
  });

  it("prioriza não conformidades recentes depois de ações atrasadas e antes de ausência de dados", () => {
    const projection = buildDashboardProjection(
      [metric()],
      [north, south],
      [],
      [],
      [audit("NON_COMPLIANT", "COMPLETED"), audit("COMPLIANT")],
    );

    expect(projection.inProgressAuditCount).toBe(1);
    expect(projection.recentAuditNonConformities).toHaveLength(1);
    expect(projection.attention.map((fact) => fact.kind)).toEqual([
      "audit_non_compliance",
      "missing_data",
    ]);
  });

  it("não inclui auditoria concluída sem não conformidade nem auditoria aberta na atenção", () => {
    const projection = buildDashboardProjection(
      [metric()],
      [north],
      [],
      [],
      [audit("COMPLIANT", "COMPLETED"), audit("NON_COMPLIANT")],
    );

    expect(projection.recentAuditNonConformities).toEqual([]);
    expect(projection.attention).toEqual([]);
  });

  it("alerta somente documentos ativos vencidos", () => {
    const activeExpired = document();
    const archivedExpired = document({
      id: "50000000-0000-4000-8000-000000000003",
      is_archived: true,
    });
    const projection = buildDashboardProjection(
      [metric()],
      [north],
      [],
      [],
      [],
      "2026-09-15",
      [],
      [],
      [activeExpired, archivedExpired],
    );

    expect(projection.attention).toHaveLength(1);
    expect(projection.attention[0]).toMatchObject({
      document: activeExpired,
      kind: "expired_document",
    });
  });

  it("mantém somente Top 5 de um ranking por receita e acha a última importação relevante", () => {
    const stores = Array.from({ length: 6 }, (_, index) =>
      store(`30000000-0000-4000-8000-00000000000${index}`, `U-${index}`),
    );
    const metrics = stores.map((item, index) =>
      metric({
        revenue: (index + 1) * 100,
        store: { code: item.code, id: item.id, name: item.name },
        store_id: item.id,
      }),
    );
    const projection = buildDashboardProjection(metrics, stores, [
      dataImport("COMPLETED", {
        completed_at: "2026-09-10T10:00:00.000Z",
        id: "4",
      }),
      dataImport("COMPLETED_WITH_ERRORS", {
        completed_at: "2026-09-15T12:00:00.000Z",
        id: "5",
      }),
    ]);

    expect(projection.ranking.slice(0, 5)).toHaveLength(5);
    expect(projection.ranking[0]?.store.code).toBe("U-5");
    expect(projection.lastImport?.id).toBe("5");
  });
});

describe("dashboard links", () => {
  it("preserva o período e a unidade nos links internos", () => {
    const range = { endDate: "2026-09-30", startDate: "2026-09-01" };
    expect(dashboardPeriodHref(range)).toBe(
      "?inicio=2026-09-01&fim=2026-09-30",
    );
    expect(dashboardIndicatorsHref(north.id, range)).toBe(
      `/indicadores?inicio=2026-09-01&fim=2026-09-30&unidade=${north.id}`,
    );
  });
});
