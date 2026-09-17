import { describe, expect, it } from "vitest";

import { buildCommercialMetricUpsertPayload } from "@/modules/commercial/application/build-commercial-metric-upsert";
import {
  COMMERCIAL_METRIC_CONFLICT_TARGET,
  type CommercialMetricInput,
} from "@/modules/commercial/domain/commercial-metric";

const metric: CommercialMetricInput = {
  average_ticket: null,
  metric_date: "2026-09-12",
  product_sales: 0,
  revenue: 5430,
  revenue_last_year: null,
  store_id: "40000000-0000-4000-8000-000000000001",
  target_revenue: 5200,
  transaction_count: 100,
};

describe("buildCommercialMetricUpsertPayload", () => {
  it("define store_id + metric_date como alvo do upsert", () => {
    expect(COMMERCIAL_METRIC_CONFLICT_TARGET).toBe("store_id,metric_date");
  });

  it("constrói uma linha completa sem campos controlados pelo banco", () => {
    expect(buildCommercialMetricUpsertPayload([metric])).toEqual([
      {
        ...metric,
        data_import_id: null,
      },
    ]);
  });

  it("preserva zero, null e a proveniência do lote", () => {
    const dataImportId = "50000000-0000-4000-8000-000000000001";
    const [payload] = buildCommercialMetricUpsertPayload([
      { ...metric, data_import_id: dataImportId },
    ]);

    expect(payload).toMatchObject({
      average_ticket: null,
      data_import_id: dataImportId,
      product_sales: 0,
    });
    expect(payload).not.toHaveProperty("id");
    expect(payload).not.toHaveProperty("created_at");
    expect(payload).not.toHaveProperty("updated_at");
  });
});
