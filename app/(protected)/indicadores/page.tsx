import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import {
  aggregateMetrics,
  groupDaily,
} from "@/modules/commercial/analytics/commercial-analytics";
import {
  dailyExportHeaders,
  dailyExportRows,
} from "@/modules/commercial/analytics/analytics-export";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import {
  AnalyticsCards,
  DailyTable,
} from "@/modules/commercial/ui/analytics-view";
import { AnalyticsFilters } from "@/modules/commercial/ui/analytics-filters";
import { ExportButtons } from "@/modules/commercial/ui/export-buttons";
import { getCommercialAnalytics } from "@/services/commercial/commercial-analytics.service";
import { listStores } from "@/services/stores/store.service";
export const metadata: Metadata = { title: "Indicadores comerciais" };
function defaults(params: { inicio?: string; fim?: string }) {
  const today = operationalDate();
  return {
    endDate: params.fim ?? today,
    startDate: params.inicio ?? `${today.slice(0, 8)}01`,
  };
}

export default async function Indicators({
  searchParams,
}: {
  searchParams: Promise<{ inicio?: string; fim?: string; unidade?: string }>;
}) {
  const params = await searchParams;
  const dates = defaults(params);
  const [result, stores] = await Promise.all([
    getCommercialAnalytics({ ...dates, storeId: params.unidade }),
    listStores(),
  ]);

  return (
    <PageContainer size="wide">
      <PageHeader
        description="Acompanhe o desempenho comercial da rede no período selecionado."
        eyebrow="Comercial"
        title="Indicadores comerciais"
      />
      <AnalyticsFilters
        endDate={dates.endDate}
        startDate={dates.startDate}
        storeId={params.unidade}
        stores={stores.success ? stores.stores : []}
      />
      {result.success ? (
        <>
          <AnalyticsCards summary={aggregateMetrics(result.metrics)} />
          <ExportButtons
            fileName={`indicadores-${dates.startDate}-${dates.endDate}`}
            headers={dailyExportHeaders}
            rows={dailyExportRows(groupDaily(result.metrics))}
          />
          <DailyTable metrics={result.metrics} />
        </>
      ) : (
        <ErrorState
          description={result.message}
          title="Indicadores indisponíveis"
        />
      )}
    </PageContainer>
  );
}
