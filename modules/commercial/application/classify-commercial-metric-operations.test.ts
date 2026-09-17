import { describe, expect, it } from "vitest";

import {
  classifyCommercialMetricOperations,
  getCompletedImportStatus,
} from "@/modules/commercial/application/classify-commercial-metric-operations";

describe("classifyCommercialMetricOperations", () => {
  it("separa inserções e atualizações a partir das chaves existentes", () => {
    const result = classifyCommercialMetricOperations(
      [
        {
          average_ticket: null,
          metric_date: "2026-09-10",
          product_sales: null,
          revenue: 10,
          revenue_last_year: null,
          store_id: "store-a",
          target_revenue: null,
          transaction_count: null,
        },
        {
          average_ticket: null,
          metric_date: "2026-09-11",
          product_sales: null,
          revenue: 20,
          revenue_last_year: null,
          store_id: "store-b",
          target_revenue: null,
          transaction_count: null,
        },
      ],
      new Set(["store-a:2026-09-10"]),
    );
    expect(result).toEqual({ insertedRows: 1, updatedRows: 1 });
  });

  it("define o status final conforme a existência de rejeições", () => {
    expect(getCompletedImportStatus(0)).toBe("COMPLETED");
    expect(getCompletedImportStatus(1)).toBe("COMPLETED_WITH_ERRORS");
  });
});
