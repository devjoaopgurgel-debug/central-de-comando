import { describe, expect, it } from "vitest";

import {
  aggregateMetrics,
  buildRanking,
  groupDaily,
  type AnalyticsMetric,
} from "@/modules/commercial/analytics/commercial-analytics";
import {
  buildCsv,
  dailyExportHeaders,
  dailyExportRows,
  rankingExportRows,
} from "@/modules/commercial/analytics/analytics-export";
import {
  operationalDate,
  periodPresets,
} from "@/modules/commercial/analytics/periods";

const north = {
  code: "NORTE",
  id: "10000000-0000-4000-8000-000000000001",
  name: "Unidade Norte",
};
const south = {
  code: "SUL",
  id: "10000000-0000-4000-8000-000000000002",
  name: "Unidade Sul",
};

function metric(overrides: Partial<AnalyticsMetric> = {}): AnalyticsMetric {
  return {
    average_ticket: null,
    metric_date: "2026-09-10",
    product_sales: null,
    revenue: 100,
    revenue_last_year: null,
    store: north,
    store_id: north.id,
    target_revenue: null,
    transaction_count: null,
    ...overrides,
  };
}

describe("aggregateMetrics", () => {
  it("soma receita e usa somente linhas comparáveis para meta e LY", () => {
    const result = aggregateMetrics([
      metric({
        product_sales: 10,
        revenue: 100,
        revenue_last_year: 80,
        target_revenue: 200,
        transaction_count: 4,
      }),
      metric({
        metric_date: "2026-09-11",
        product_sales: null,
        revenue: 300,
        revenue_last_year: null,
        target_revenue: null,
        transaction_count: null,
      }),
    ]);

    expect(result).toMatchObject({
      achievement: 0.5,
      growth: 0.25,
      ly: 80,
      meta: 200,
      productSales: 10,
      revenue: 400,
      ticket: 25,
      total: 2,
      transactionCount: 4,
    });
    expect(result.coverage).toEqual({ ly: 1, meta: 1, productSales: 1, tc: 1 });
  });

  it("não inventa meta, LY, TC ou produtos ausentes e evita divisões por zero", () => {
    const absent = aggregateMetrics([metric({ revenue: 80 })]);
    const zeros = aggregateMetrics([
      metric({
        product_sales: 0,
        revenue_last_year: 0,
        target_revenue: 0,
        transaction_count: 0,
      }),
    ]);

    expect(absent).toMatchObject({
      achievement: null,
      growth: null,
      ly: null,
      meta: null,
      productSales: null,
      ticket: null,
      transactionCount: null,
    });
    expect(zeros).toMatchObject({
      achievement: null,
      growth: null,
      productSales: 0,
      ticket: null,
      transactionCount: 0,
    });
  });

  it("calcula ticket ponderado por transações, e não a média dos tickets importados", () => {
    const result = aggregateMetrics([
      metric({ average_ticket: 90, revenue: 90, transaction_count: 1 }),
      metric({
        average_ticket: 10,
        metric_date: "2026-09-11",
        revenue: 100,
        transaction_count: 10,
      }),
      metric({
        average_ticket: 999,
        metric_date: "2026-09-12",
        revenue: 500,
        transaction_count: null,
      }),
    ]);

    expect(result.ticket).toBeCloseTo(190 / 11);
  });

  it("agrupa a evolução por data em ordem cronológica", () => {
    const days = groupDaily([
      metric({ metric_date: "2026-09-11", revenue: 150 }),
      metric({ metric_date: "2026-09-10", revenue: 100 }),
      metric({ metric_date: "2026-09-10", revenue: 200 }),
    ]);

    expect(days.map((day) => day.date)).toEqual(["2026-09-10", "2026-09-11"]);
    expect(days[0]?.summary.revenue).toBe(300);
  });
});

describe("buildRanking", () => {
  it("agrega por unidade, ordena a métrica solicitada e deixa nulos ao fim", () => {
    const rows = buildRanking(
      [
        metric({ revenue: 100, store: north, store_id: north.id }),
        metric({
          revenue: 200,
          store: south,
          store_id: south.id,
          target_revenue: 100,
        }),
      ],
      "achievement",
    );

    expect(rows.map((row) => row.store.code)).toEqual(["SUL", "NORTE"]);
    expect(rows[0]?.achievement).toBe(2);
    expect(rows[1]?.achievement).toBeNull();
  });

  it("respeita ordenação ascendente e conserva posições derivadas da lista", () => {
    const rows = buildRanking(
      [
        metric({ revenue: 300, store: north, store_id: north.id }),
        metric({ revenue: 100, store: south, store_id: south.id }),
      ],
      "revenue",
      "asc",
    );

    expect(rows.map((row) => row.store.code)).toEqual(["SUL", "NORTE"]);
    expect(rankingExportRows(rows).map((row) => row.Posição)).toEqual([1, 2]);
  });
});

describe("analytics periods and exports", () => {
  it("constrói períodos inclusivos na data operacional de Fortaleza", () => {
    expect(periodPresets("2026-03-01")).toEqual([
      { endDate: "2026-03-01", label: "Hoje", startDate: "2026-03-01" },
      {
        endDate: "2026-03-01",
        label: "Últimos 7 dias",
        startDate: "2026-02-23",
      },
      {
        endDate: "2026-03-01",
        label: "Mês atual",
        startDate: "2026-03-01",
      },
      {
        endDate: "2026-02-28",
        label: "Mês anterior",
        startDate: "2026-02-01",
      },
    ]);
    expect(operationalDate(new Date("2026-09-15T02:30:00.000Z"))).toBe(
      "2026-09-14",
    );
  });

  it("prepara CSV em ponto e vírgula preservando cabeçalhos e valores nulos", () => {
    const rows = dailyExportRows(
      groupDaily([metric({ revenue: 123.45, target_revenue: null })]),
    );
    const csv = buildCsv(dailyExportHeaders, rows);

    expect(csv.split("\r\n")).toHaveLength(2);
    expect(csv).toContain('"Data";"Receita"');
    expect(csv).toContain('"2026-09-10";"123.45"');
    expect(csv).toContain('""');
  });
});
