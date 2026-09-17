export type DashboardDateRange = { endDate: string; startDate: string };

export function dashboardPeriodHref({
  endDate,
  startDate,
}: DashboardDateRange) {
  return `?inicio=${startDate}&fim=${endDate}`;
}

export function dashboardIndicatorsHref(
  storeId: string,
  range: DashboardDateRange,
) {
  return `/indicadores?inicio=${range.startDate}&fim=${range.endDate}&unidade=${storeId}`;
}
