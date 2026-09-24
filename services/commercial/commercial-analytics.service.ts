import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import type { AnalyticsMetric } from "@/modules/commercial/analytics/commercial-analytics";

const filtersSchema = z
  .object({
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    storeId: z.string().uuid().optional(),
  })
  .refine((value) => value.startDate <= value.endDate);
export type AnalyticsFilters = z.infer<typeof filtersSchema>;

export async function getCommercialAnalytics(
  filters: AnalyticsFilters,
): Promise<
  | { metrics: AnalyticsMetric[]; success: true }
  | { message: string; success: false }
> {
  if (!filtersSchema.safeParse(filters).success)
    return { message: "O período informado é inválido.", success: false };
  try {
    const supabase = await createClient();
    const { data: claims, error: authError } = await supabase.auth.getClaims();
    if (authError || !claims?.claims?.sub)
      return {
        message: "Sua sessão expirou. Entre novamente.",
        success: false,
      };
    let query = supabase
      .from("commercial_metrics")
      .select(
        "average_ticket, metric_date, product_sales, revenue, revenue_last_year, store_id, target_revenue, transaction_count, stores!inner(id, code, name)",
      )
      .is("stores.deleted_at", null)
      .gte("metric_date", filters.startDate)
      .lte("metric_date", filters.endDate)
      .order("metric_date", { ascending: true });
    if (filters.storeId) query = query.eq("store_id", filters.storeId);
    const { data, error } = await query;
    if (error)
      return {
        message: "Não foi possível carregar os indicadores comerciais.",
        success: false,
      };
    const metrics = (data ?? [])
      .map(({ stores, ...row }) => ({
        ...row,
        store: Array.isArray(stores) ? stores[0] : stores,
      }))
      .filter((row): row is AnalyticsMetric => Boolean(row.store));
    return { metrics, success: true };
  } catch {
    return {
      message: "Não foi possível carregar os indicadores comerciais.",
      success: false,
    };
  }
}
