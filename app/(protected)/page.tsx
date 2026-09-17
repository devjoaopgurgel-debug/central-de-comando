import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { buildDashboardProjection } from "@/modules/dashboard/dashboard-projection";
import {
  AttentionSection,
  DashboardKpis,
  DashboardPeriodFilter,
  NoImportsState,
  NoMetricsState,
  PeriodEvolution,
  QuickActions,
  RankingSummary,
  RecentImports,
  VisitSummary,
  MaintenanceSummary,
} from "@/modules/dashboard/ui/dashboard-view";
import { getDashboardData } from "@/services/dashboard/dashboard.service";

export const metadata: Metadata = { title: "Visão geral" };

function periodDefaults(params: { fim?: string; inicio?: string }) {
  const today = operationalDate();
  return {
    endDate: params.fim ?? today,
    startDate: params.inicio ?? `${today.slice(0, 8)}01`,
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ fim?: string; inicio?: string }>;
}) {
  const params = await searchParams;
  const range = periodDefaults(params);
  const {
    actions,
    analytics,
    audits,
    imports,
    stores,
    visits,
    maintenance,
    documents,
  } = await getDashboardData(range);
  const visitProjection = buildDashboardProjection(
    [],
    stores.success ? stores.stores : [],
    [],
    actions.success ? actions.plans : [],
    audits.success ? audits.audits : [],
    operationalDate(),
    visits.success ? visits.visits : [],
    maintenance.success ? maintenance.items : [],
    documents.success ? documents.items : [],
  );

  return (
    <PageContainer size="wide">
      <PageHeader
        description="Acompanhe o desempenho da rede e o que precisa da sua atenção."
        eyebrow="Visão"
        title="Visão geral"
      />
      {visits.success ? <VisitSummary projection={visitProjection} /> : null}
      {maintenance.success ? (
        <MaintenanceSummary projection={visitProjection} />
      ) : null}

      {!analytics.success ? (
        <ErrorState
          description={analytics.message}
          title="Indicadores indisponíveis"
        />
      ) : imports.success && imports.imports.length === 0 ? (
        <>
          <NoImportsState />
          <DashboardPeriodFilter {...range} />
        </>
      ) : analytics.metrics.length === 0 ? (
        <>
          <NoMetricsState />
          <DashboardPeriodFilter {...range} />
        </>
      ) : (
        (() => {
          const projection = buildDashboardProjection(
            analytics.metrics,
            stores.success ? stores.stores : [],
            imports.success ? imports.imports : [],
            actions.success ? actions.plans : [],
            audits.success ? audits.audits : [],
            operationalDate(),
            visits.success ? visits.visits : [],
            maintenance.success ? maintenance.items : [],
            documents.success ? documents.items : [],
          );
          return (
            <>
              <DashboardKpis projection={projection} />
              <DashboardPeriodFilter {...range} />
              <AttentionSection projection={projection} range={range} />
              <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1.25fr)_minmax(360px,0.75fr)]">
                <RankingSummary projection={projection} range={range} />
                {imports.success ? (
                  <RecentImports
                    imports={imports.imports}
                    lastImport={projection.lastImport}
                  />
                ) : (
                  <section aria-labelledby="imports-title">
                    <h2
                      className="text-ink mb-3 text-base font-bold"
                      id="imports-title"
                    >
                      Importações recentes
                    </h2>
                    <Card>
                      <ErrorState
                        description={imports.message}
                        title="Importações indisponíveis"
                      />
                    </Card>
                  </section>
                )}
              </div>
              <PeriodEvolution projection={projection} />
              <QuickActions />
            </>
          );
        })()
      )}
    </PageContainer>
  );
}
