import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import {
  aggregateMetrics,
  buildRanking,
  type RankingSort,
} from "@/modules/commercial/analytics/commercial-analytics";
import {
  rankingExportHeaders,
  rankingExportRows,
} from "@/modules/commercial/analytics/analytics-export";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { AnalyticsFilters } from "@/modules/commercial/ui/analytics-filters";
import {
  AnalyticsCards,
  RankingTable,
} from "@/modules/commercial/ui/analytics-view";
import { ExportButtons } from "@/modules/commercial/ui/export-buttons";
import { getCommercialAnalytics } from "@/services/commercial/commercial-analytics.service";
export const metadata: Metadata = { title: "Ranking" };
const allowed = new Set<RankingSort>([
  "revenue",
  "meta",
  "achievement",
  "growth",
  "ticket",
  "tc",
  "productSales",
]);

export default async function Ranking({
  searchParams,
}: {
  searchParams: Promise<{
    inicio?: string;
    fim?: string;
    ordem?: string;
    direcao?: string;
  }>;
}) {
  const params = await searchParams;
  const today = operationalDate();
  const startDate = params.inicio ?? `${today.slice(0, 8)}01`;
  const endDate = params.fim ?? today;
  const sort = allowed.has(params.ordem as RankingSort)
    ? (params.ordem as RankingSort)
    : "revenue";
  const direction = params.direcao === "asc" ? "asc" : "desc";
  const result = await getCommercialAnalytics({ endDate, startDate });
  const rows = result.success
    ? buildRanking(result.metrics, sort, direction)
    : [];

  return (
    <PageContainer size="wide">
      <PageHeader
        description="Compare as unidades pelo desempenho comercial do período."
        eyebrow="Comercial"
        title="Ranking de unidades"
      />
      <AnalyticsFilters endDate={endDate} ranking startDate={startDate} />
      {result.success ? (
        <>
          <AnalyticsCards summary={aggregateMetrics(result.metrics)} />
          <form className="mt-6 flex flex-wrap items-center gap-2">
            <input name="inicio" type="hidden" value={startDate} />
            <input name="fim" type="hidden" value={endDate} />
            <label className="text-xs font-semibold">
              Ordenar por
              <select
                className="rounded-control border-line bg-surface ml-2 min-h-9 border px-2"
                defaultValue={sort}
                name="ordem"
              >
                {[
                  ["revenue", "Receita"],
                  ["meta", "Meta"],
                  ["achievement", "Atingimento"],
                  ["growth", "Crescimento"],
                  ["ticket", "Ticket Médio"],
                  ["tc", "TC"],
                  ["productSales", "Venda de Produtos"],
                ].map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <select
              className="rounded-control border-line bg-surface min-h-9 border px-2 text-xs"
              defaultValue={direction}
              name="direcao"
            >
              <option value="desc">Maior para menor</option>
              <option value="asc">Menor para maior</option>
            </select>
            <button className="text-primary text-xs font-bold">
              Atualizar
            </button>
          </form>
          <ExportButtons
            fileName={`ranking-${startDate}-${endDate}`}
            headers={rankingExportHeaders}
            rows={rankingExportRows(rows)}
          />
          <RankingTable endDate={endDate} rows={rows} startDate={startDate} />
        </>
      ) : (
        <ErrorState description={result.message} title="Ranking indisponível" />
      )}
    </PageContainer>
  );
}
