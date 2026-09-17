import type { Database } from "@/lib/supabase/database.types";

export const COMMERCIAL_CURRENCY = "BRL" as const;
export const COMMERCIAL_METRIC_CONFLICT_TARGET =
  "store_id,metric_date" as const;
export const COMMERCIAL_TIME_ZONE = "America/Fortaleza" as const;

export type CommercialMetric =
  Database["public"]["Tables"]["commercial_metrics"]["Row"];
export type CommercialMetricInsert =
  Database["public"]["Tables"]["commercial_metrics"]["Insert"];

type CommercialMetricKey = Pick<CommercialMetric, "metric_date" | "store_id">;
type CommercialMetricFacts = Pick<
  CommercialMetric,
  | "average_ticket"
  | "product_sales"
  | "revenue"
  | "revenue_last_year"
  | "target_revenue"
  | "transaction_count"
>;

export type CommercialMetricInput = CommercialMetricKey &
  CommercialMetricFacts & {
    data_import_id?: string | null;
  };

export type CommercialMetricUpdate = CommercialMetricKey &
  Partial<CommercialMetricFacts> & {
    data_import_id?: string | null;
  };

export type CommercialMetricListFilters = {
  dateFrom?: string;
  dateTo?: string;
  storeId?: string;
};
