import { describe, expect, it } from "vitest";

import {
  commercialMetricBatchSchema,
  commercialMetricInputSchema,
} from "@/schemas/commercial-metric.schema";

const validMetric = {
  average_ticket: "54.30",
  data_import_id: "50000000-0000-4000-8000-000000000001",
  metric_date: "2026-09-12",
  product_sales: "230.00",
  revenue: "5430.00",
  revenue_last_year: "5000.00",
  store_id: "40000000-0000-4000-8000-000000000001",
  target_revenue: "5200.00",
  transaction_count: "100",
};

describe("commercialMetricInputSchema", () => {
  it("normaliza valores monetários, TC e data comercial", () => {
    expect(commercialMetricInputSchema.parse(validMetric)).toEqual({
      average_ticket: 54.3,
      data_import_id: "50000000-0000-4000-8000-000000000001",
      metric_date: "2026-09-12",
      product_sales: 230,
      revenue: 5430,
      revenue_last_year: 5000,
      store_id: "40000000-0000-4000-8000-000000000001",
      target_revenue: 5200,
      transaction_count: 100,
    });
  });

  it("mantém zero como valor informado e converte ausências opcionais em null", () => {
    const result = commercialMetricInputSchema.parse({
      metric_date: "2026-09-12",
      revenue: 0,
      store_id: "40000000-0000-4000-8000-000000000001",
      target_revenue: 0,
    });

    expect(result).toMatchObject({
      average_ticket: null,
      data_import_id: null,
      product_sales: null,
      revenue: 0,
      revenue_last_year: null,
      target_revenue: 0,
      transaction_count: null,
    });
  });

  it.each([
    "revenue",
    "target_revenue",
    "revenue_last_year",
    "average_ticket",
    "product_sales",
  ] as const)("rejeita valor negativo em %s", (field) => {
    expect(
      commercialMetricInputSchema.safeParse({
        ...validMetric,
        [field]: -0.01,
      }).success,
    ).toBe(false);
  });

  it("rejeita precisão monetária acima de duas casas decimais", () => {
    expect(
      commercialMetricInputSchema.safeParse({
        ...validMetric,
        revenue: "10.001",
      }).success,
    ).toBe(false);
  });

  it("rejeita data inexistente", () => {
    expect(
      commercialMetricInputSchema.safeParse({
        ...validMetric,
        metric_date: "2026-02-30",
      }).success,
    ).toBe(false);
  });

  it("rejeita TC negativo ou fracionário", () => {
    expect(
      commercialMetricInputSchema.safeParse({
        ...validMetric,
        transaction_count: -1,
      }).success,
    ).toBe(false);
    expect(
      commercialMetricInputSchema.safeParse({
        ...validMetric,
        transaction_count: 1.5,
      }).success,
    ).toBe(false);
  });

  it("rejeita chaves repetidas dentro do mesmo lote", () => {
    expect(
      commercialMetricBatchSchema.safeParse([validMetric, validMetric]).success,
    ).toBe(false);
  });
});
