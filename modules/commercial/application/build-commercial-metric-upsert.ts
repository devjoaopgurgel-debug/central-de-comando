import type {
  CommercialMetricInput,
  CommercialMetricInsert,
} from "@/modules/commercial/domain/commercial-metric";

export function buildCommercialMetricUpsertPayload(
  metrics: readonly CommercialMetricInput[],
): CommercialMetricInsert[] {
  return metrics.map((metric) => ({
    average_ticket: metric.average_ticket,
    data_import_id: metric.data_import_id ?? null,
    metric_date: metric.metric_date,
    product_sales: metric.product_sales,
    revenue: metric.revenue,
    revenue_last_year: metric.revenue_last_year,
    store_id: metric.store_id,
    target_revenue: metric.target_revenue,
    transaction_count: metric.transaction_count,
  }));
}
