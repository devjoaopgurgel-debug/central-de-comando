export type AnalyticsMetric = {
  average_ticket: number | null;
  metric_date: string;
  product_sales: number | null;
  revenue: number;
  revenue_last_year: number | null;
  store: { code: string; id: string; name: string };
  store_id: string;
  target_revenue: number | null;
  transaction_count: number | null;
};

export type AnalyticsSummary = {
  achievement: number | null;
  comparableRevenueLy: number;
  comparableRevenueMeta: number;
  comparableRevenueTc: number;
  growth: number | null;
  ly: number | null;
  meta: number | null;
  productSales: number | null;
  revenue: number;
  ticket: number | null;
  total: number;
  transactionCount: number | null;
  coverage: Record<"ly" | "meta" | "productSales" | "tc", number>;
};

function sum(values: readonly (number | null)[]) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

export function aggregateMetrics(
  metrics: readonly AnalyticsMetric[],
): AnalyticsSummary {
  const total = metrics.length;
  const withMeta = metrics.filter((metric) => metric.target_revenue !== null);
  const withLy = metrics.filter((metric) => metric.revenue_last_year !== null);
  const withTc = metrics.filter((metric) => metric.transaction_count !== null);
  const withProducts = metrics.filter(
    (metric) => metric.product_sales !== null,
  );
  const meta = withMeta.length
    ? sum(withMeta.map((metric) => metric.target_revenue))
    : null;
  const comparableRevenueMeta = sum(withMeta.map((metric) => metric.revenue));
  const ly = withLy.length
    ? sum(withLy.map((metric) => metric.revenue_last_year))
    : null;
  const comparableRevenueLy = sum(withLy.map((metric) => metric.revenue));
  const transactionCount = withTc.length
    ? sum(withTc.map((metric) => metric.transaction_count))
    : null;
  const comparableRevenueTc = sum(withTc.map((metric) => metric.revenue));
  return {
    achievement: meta && meta > 0 ? comparableRevenueMeta / meta : null,
    comparableRevenueLy,
    comparableRevenueMeta,
    comparableRevenueTc,
    coverage: {
      ly: withLy.length,
      meta: withMeta.length,
      productSales: withProducts.length,
      tc: withTc.length,
    },
    growth: ly && ly > 0 ? (comparableRevenueLy - ly) / ly : null,
    ly,
    meta,
    productSales: withProducts.length
      ? sum(withProducts.map((metric) => metric.product_sales))
      : null,
    revenue: sum(metrics.map((metric) => metric.revenue)),
    ticket:
      transactionCount && transactionCount > 0
        ? comparableRevenueTc / transactionCount
        : null,
    total,
    transactionCount,
  };
}

export function groupDaily(metrics: readonly AnalyticsMetric[]) {
  return [
    ...metrics.reduce((groups, metric) => {
      groups.set(metric.metric_date, [
        ...(groups.get(metric.metric_date) ?? []),
        metric,
      ]);
      return groups;
    }, new Map<string, AnalyticsMetric[]>()),
  ]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, values]) => ({ date, summary: aggregateMetrics(values) }));
}

export type RankingRow = ReturnType<typeof aggregateMetrics> & {
  store: AnalyticsMetric["store"];
};
export type RankingSort =
  | "achievement"
  | "growth"
  | "meta"
  | "productSales"
  | "revenue"
  | "tc"
  | "ticket";

export function buildRanking(
  metrics: readonly AnalyticsMetric[],
  sort: RankingSort = "revenue",
  direction: "asc" | "desc" = "desc",
) {
  const grouped = new Map<string, AnalyticsMetric[]>();
  for (const metric of metrics)
    grouped.set(metric.store_id, [
      ...(grouped.get(metric.store_id) ?? []),
      metric,
    ]);
  const rows: RankingRow[] = [...grouped.values()].map((values) => ({
    ...aggregateMetrics(values),
    store: values[0]!.store,
  }));
  const key: Record<RankingSort, keyof AnalyticsSummary> = {
    achievement: "achievement",
    growth: "growth",
    meta: "meta",
    productSales: "productSales",
    revenue: "revenue",
    tc: "transactionCount",
    ticket: "ticket",
  };
  return rows.sort((left, right) => {
    const a = left[key[sort]] as number | null;
    const b = right[key[sort]] as number | null;
    if (a === null)
      return b === null ? left.store.code.localeCompare(right.store.code) : 1;
    if (b === null) return -1;
    return direction === "desc" ? b - a : a - b;
  });
}
