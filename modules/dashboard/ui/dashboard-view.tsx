import {
  AlertTriangle,
  ArrowRight,
  CalendarPlus,
  FileUp,
  ListTodo,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ImportStatusBadge } from "@/modules/commercial/ui/import-status-badge";
import {
  showMoney,
  showNumber,
  showPercent,
} from "@/modules/commercial/analytics/analytics-format";
import { periodPresets } from "@/modules/commercial/analytics/periods";
import {
  dashboardIndicatorsHref,
  dashboardPeriodHref,
  type DashboardDateRange,
} from "@/modules/dashboard/dashboard-links";
import type {
  AttentionFact,
  DashboardProjection,
} from "@/modules/dashboard/dashboard-projection";
import type { DataImport } from "@/modules/commercial/domain/data-import";
import { formatDate, formatDateTime } from "@/utils/format";

type DateRange = DashboardDateRange;

function coverage(
  total: number,
  known: number,
  label: "LY" | "Meta" | "TC" | "Venda de Produtos",
) {
  if (known === total) return `Cobertura: ${known} de ${total} registros`;
  return `${label} parcial: ${known} de ${total} registros`;
}

export function DashboardPeriodFilter({ endDate, startDate }: DateRange) {
  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {periodPresets().map((period) => (
          <Link
            className="rounded-control border-line bg-surface hover:bg-surface-muted min-h-8 border px-3 py-1.5 text-xs font-semibold"
            href={dashboardPeriodHref(period)}
            key={period.label}
          >
            {period.label}
          </Link>
        ))}
      </div>
      <form className="border-line bg-surface-muted mt-3 flex flex-wrap items-end gap-3 border p-4">
        <p className="text-ink-muted w-full text-xs font-semibold">
          Período personalizado
        </p>
        <label className="grid gap-1 text-xs font-semibold">
          Início
          <input
            className="rounded-control border-line bg-surface min-h-10 border px-3"
            defaultValue={startDate}
            name="inicio"
            type="date"
          />
        </label>
        <label className="grid gap-1 text-xs font-semibold">
          Fim
          <input
            className="rounded-control border-line bg-surface min-h-10 border px-3"
            defaultValue={endDate}
            name="fim"
            type="date"
          />
        </label>
        <button className="rounded-control border-accent bg-accent hover:bg-accent-hover min-h-10 border px-4 text-sm font-semibold text-white">
          Aplicar período
        </button>
      </form>
    </div>
  );
}

export function DashboardKpis({
  projection,
}: {
  projection: DashboardProjection;
}) {
  const { summary } = projection;
  const cards = [
    { label: "Receita", value: showMoney(summary.revenue) },
    {
      label: "Meta",
      note: coverage(summary.total, summary.coverage.meta, "Meta"),
      value: showMoney(summary.meta),
    },
    { label: "Atingimento", value: showPercent(summary.achievement) },
    {
      label: "Crescimento vs LY",
      note: coverage(summary.total, summary.coverage.ly, "LY"),
      value: showPercent(summary.growth),
    },
    { label: "Ticket médio", value: showMoney(summary.ticket) },
    {
      label: "TC",
      note: coverage(summary.total, summary.coverage.tc, "TC"),
      value: showNumber(summary.transactionCount),
    },
    {
      label: "Venda de produtos",
      note: coverage(
        summary.total,
        summary.coverage.productSales,
        "Venda de Produtos",
      ),
      value: showMoney(summary.productSales),
    },
    {
      label: "Unidades ativas",
      value: showNumber(projection.activeStores.length),
    },
  ];

  return (
    <section aria-labelledby="kpis-title" className="mt-7">
      <h2 className="sr-only" id="kpis-title">
        Indicadores executivos
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card className="p-4" key={card.label}>
            <p className="text-ink-muted text-xs">{card.label}</p>
            <p className="text-ink mt-1 text-xl font-bold" data-numeric>
              {card.value}
            </p>
            {card.note ? (
              <p className="text-ink-muted mt-1 text-[10px]">{card.note}</p>
            ) : null}
          </Card>
        ))}
      </div>
    </section>
  );
}

function AttentionCopy({
  fact,
  range,
}: {
  fact: AttentionFact;
  range: DateRange;
}) {
  if (fact.kind === "failed_import")
    return {
      description: `A importação de ${fact.import.original_file_name} falhou e requer conferência.`,
      href: `/importacoes/${fact.import.id}`,
      title: "Falha na importação",
    };
  if (fact.kind === "rejected_import")
    return {
      description: `${fact.import.original_file_name}: ${fact.import.rejected_rows} linha(s) rejeitada(s).`,
      href: `/importacoes/${fact.import.id}`,
      title: "Importação com rejeições",
    };
  if (fact.kind === "expired_document")
    return {
      description: `${fact.document.store.code} · ${fact.document.store.name} — ${fact.document.title}. Validade: ${formatDate(fact.document.expires_on!)}.`,
      href: `/documentos/${fact.document.id}`,
      title: "Documento vencido",
    };
  if (fact.kind === "missing_data")
    return {
      description: `${fact.store.code} — ${fact.store.name} não possui dados comerciais no período.`,
      href: dashboardIndicatorsHref(fact.store.id, range),
      title: "Unidade sem dados",
    };
  if (fact.kind === "overdue_action")
    return {
      description: `${fact.plan.store.code} · ${fact.plan.store.name} — ${fact.plan.title}. Responsável: ${fact.plan.responsible_name}. Prazo: ${formatDate(fact.plan.due_date)}. ${fact.plan.priority === "URGENT" ? "Urgente." : ""}`,
      href: `/acoes/${fact.plan.id}`,
      title: "Ação atrasada",
    };
  if (fact.kind === "audit_non_compliance")
    return {
      description: `${fact.audit.store?.code ?? "Unidade"} · ${fact.audit.template_name_snapshot}: ${fact.audit.items.filter((item) => item.result === "NON_COMPLIANT").length} não conformidade(s) registrada(s).`,
      href: `/auditorias/${fact.audit.id}`,
      title: "Não conformidade em auditoria",
    };
  if (fact.kind === "overdue_visit")
    return {
      description: `${fact.visit.store.code} · ${fact.visit.store.name} — ${fact.visit.visit_type_name_snapshot}. Prevista para ${formatDateTime(fact.visit.scheduled_start_at)}.`,
      href: `/visitas/${fact.visit.id}`,
      title: "Visita atrasada",
    };
  if (fact.kind === "overdue_maintenance")
    return {
      description: `${fact.maintenance.store.code} · ${fact.maintenance.store.name} — ${fact.maintenance.title}. Prazo: ${fact.maintenance.due_date ? formatDate(fact.maintenance.due_date) : "não definido"}.`,
      href: `/manutencoes/${fact.maintenance.id}`,
      title: "Manutenção atrasada",
    };
  if (fact.kind === "below_target")
    return {
      description: `${fact.row.store.code} — Receita comparável ${showMoney(fact.row.comparableRevenueMeta)} de Meta ${showMoney(fact.row.meta)} (${showPercent(fact.row.achievement)}).`,
      href: dashboardIndicatorsHref(fact.row.store.id, range),
      title: "Resultado abaixo da meta",
    };
  return {
    description: `${fact.row.store.code} — Receita comparável ${showMoney(fact.row.comparableRevenueLy)} vs LY ${showMoney(fact.row.ly)} (${showPercent(fact.row.growth)}).`,
    href: dashboardIndicatorsHref(fact.row.store.id, range),
    title: "Queda versus LY",
  };
}

export function AttentionSection({
  projection,
  range,
}: {
  projection: DashboardProjection;
  range: DateRange;
}) {
  return (
    <section aria-labelledby="attention-title" className="mt-8">
      <div className="mb-3">
        <h2 className="text-ink text-base font-bold" id="attention-title">
          O que precisa da sua atenção
        </h2>
        <p className="text-ink-muted mt-1 text-sm">
          Fatos objetivos ordenados por prioridade operacional.
        </p>
        <Link
          className="text-primary mt-2 inline-block text-xs font-bold"
          href="/acoes"
        >
          Ações abertas: {projection.openActionCount} · Atrasadas:{" "}
          {projection.overdueActionCount} · Ver ações
        </Link>
        <Link
          className="text-primary mt-2 ml-3 inline-block text-xs font-bold"
          href="/auditorias"
        >
          Auditorias em andamento: {projection.inProgressAuditCount} · Não
          conformidades recentes: {projection.recentAuditNonConformities.length}{" "}
          · Ver auditorias
        </Link>
      </div>
      <Card>
        {projection.attention.length ? (
          <ul className="divide-line divide-y">
            {projection.attention.map((fact, index) => {
              const item = AttentionCopy({ fact, range });
              return (
                <li key={`${fact.kind}-${index}`}>
                  <Link
                    className="group hover:bg-surface-subtle flex items-start gap-3 p-4 transition-colors sm:p-5"
                    href={item.href}
                  >
                    <TriangleAlert
                      aria-hidden="true"
                      className={
                        fact.priority < 3
                          ? "text-critical mt-0.5 size-4 shrink-0"
                          : "text-accent mt-0.5 size-4 shrink-0"
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="text-ink block text-sm font-bold">
                        {item.title}
                      </span>
                      <span className="text-ink-muted mt-1 block text-xs leading-5">
                        {item.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="text-ink-muted group-hover:text-primary mt-1 size-4 shrink-0"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="flex items-center gap-3 p-5">
            <AlertTriangle aria-hidden="true" className="text-healthy size-5" />
            <p className="text-ink text-sm font-semibold">
              Nenhum fato de atenção foi encontrado neste período.
            </p>
          </div>
        )}
      </Card>
    </section>
  );
}

export function RankingSummary({
  projection,
  range,
}: {
  projection: DashboardProjection;
  range: DateRange;
}) {
  return (
    <section aria-labelledby="ranking-title">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-ink text-base font-bold" id="ranking-title">
            Desempenho das unidades
          </h2>
          <p className="text-ink-muted mt-1 text-sm">Top Receita do período.</p>
        </div>
        <Link
          className="text-primary inline-flex shrink-0 items-center gap-1 text-xs font-bold"
          href={`/ranking${dashboardPeriodHref(range)}`}
        >
          Ver ranking completo{" "}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
      <Card className="overflow-hidden">
        {projection.ranking.length ? (
          <ol className="divide-line divide-y">
            {projection.ranking.slice(0, 5).map((row, index) => (
              <li key={row.store.id}>
                <Link
                  className="hover:bg-surface-subtle grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 p-4 transition-colors"
                  href={dashboardIndicatorsHref(row.store.id, range)}
                >
                  <span className="text-accent text-sm font-bold" data-numeric>
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="text-ink block truncate text-sm font-bold">
                      {row.store.code}
                    </span>
                    <span className="text-ink-muted block truncate text-xs">
                      {row.store.name}
                    </span>
                  </span>
                  <span className="text-right">
                    <span
                      className="text-ink block text-sm font-bold"
                      data-numeric
                    >
                      {showMoney(row.revenue)}
                    </span>
                    <span
                      className="text-ink-muted block text-[10px]"
                      data-numeric
                    >
                      Atingimento {showPercent(row.achievement)} · Crescimento{" "}
                      {showPercent(row.growth)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-ink-muted p-5 text-sm">
            Nenhuma unidade com dados no período.
          </p>
        )}
      </Card>
    </section>
  );
}

export function VisitSummary({
  projection,
}: {
  projection: DashboardProjection;
}) {
  const next = projection.nextVisit;
  return (
    <section aria-labelledby="visits-summary-title" className="mt-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            className="text-ink text-base font-bold"
            id="visits-summary-title"
          >
            Visitas
          </h2>
          <p className="text-ink-muted mt-1 text-sm">
            Acompanhamento de campo do dia e próximo compromisso.
          </p>
        </div>
        <Link className="text-primary text-xs font-bold" href="/agenda">
          Abrir agenda
        </Link>
      </div>
      <Card className="grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <p className="text-ink-muted text-xs">Visitas hoje</p>
          <p className="text-ink mt-1 text-xl font-bold">
            {projection.todayVisitCount}
          </p>
        </div>
        <div>
          <p className="text-ink-muted text-xs">Próxima visita</p>
          {next ? (
            <Link
              className="text-primary mt-1 block text-sm font-bold"
              href={`/visitas/${next.id}`}
            >
              {formatDateTime(next.scheduled_start_at)} · {next.store.code} ·{" "}
              {next.visit_type_name_snapshot}
            </Link>
          ) : (
            <p className="text-ink mt-1 text-sm font-semibold">
              Nenhuma visita futura.
            </p>
          )}
        </div>
      </Card>
    </section>
  );
}

export function MaintenanceSummary({
  projection,
}: {
  projection: DashboardProjection;
}) {
  const open = projection.maintenance.filter((item) =>
    ["OPEN", "IN_PROGRESS", "WAITING"].includes(item.status),
  );
  return (
    <section aria-labelledby="maintenance-summary-title" className="mt-6">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2
            className="text-ink text-base font-bold"
            id="maintenance-summary-title"
          >
            Manutenção
          </h2>
          <p className="text-ink-muted mt-1 text-sm">
            Ocorrências estruturais que exigem acompanhamento.
          </p>
        </div>
        <Link className="text-primary text-xs font-bold" href="/manutencoes">
          Abrir manutenção
        </Link>
      </div>
      <Card className="grid gap-4 p-4 sm:grid-cols-2">
        <div>
          <p className="text-ink-muted text-xs">Manutenções abertas</p>
          <p className="text-ink mt-1 text-xl font-bold">{open.length}</p>
        </div>
        <div>
          <p className="text-ink-muted text-xs">Manutenções atrasadas</p>
          <p className="text-ink mt-1 text-xl font-bold">
            {projection.overdueMaintenanceCount}
          </p>
        </div>
      </Card>
    </section>
  );
}

export function RecentImports({
  imports,
  lastImport,
}: {
  imports: readonly DataImport[];
  lastImport: DashboardProjection["lastImport"];
}) {
  return (
    <section aria-labelledby="imports-title">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-ink text-base font-bold" id="imports-title">
            Importações recentes
          </h2>
          {lastImport ? (
            <div className="text-ink-muted mt-1 flex flex-wrap items-center gap-2 text-xs">
              <span>
                Última atualização:{" "}
                {formatDateTime(
                  lastImport.completed_at ?? lastImport.created_at,
                )}
              </span>
              <ImportStatusBadge status={lastImport.status} />
            </div>
          ) : null}
        </div>
        <Link className="text-primary text-xs font-bold" href="/importacoes">
          Ver importações
        </Link>
      </div>
      <Card className="overflow-hidden">
        {imports.length ? (
          <ul className="divide-line divide-y">
            {imports.map((item) => (
              <li key={item.id}>
                <Link
                  className="hover:bg-surface-subtle block p-4 transition-colors"
                  href={`/importacoes/${item.id}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-ink min-w-0 truncate text-sm font-bold">
                      {item.original_file_name}
                    </p>
                    <ImportStatusBadge status={item.status} />
                  </div>
                  <p className="text-ink-muted mt-1 text-xs">
                    {formatDateTime(item.created_at)} · {item.total_rows} linhas
                    · {item.rejected_rows} rejeitadas
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink-muted p-5 text-sm">
            Nenhuma importação realizada.
          </p>
        )}
      </Card>
    </section>
  );
}

export function PeriodEvolution({
  projection,
}: {
  projection: DashboardProjection;
}) {
  return (
    <section aria-labelledby="evolution-title" className="mt-8">
      <div className="mb-3">
        <h2 className="text-ink text-base font-bold" id="evolution-title">
          Evolução do período
        </h2>
        <p className="text-ink-muted mt-1 text-sm">Receita e meta por dia.</p>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[580px] text-left">
          <thead className="bg-surface-subtle text-ink-muted text-[11px] tracking-[0.04em] uppercase">
            <tr>
              <th className="px-4 py-3" scope="col">
                Data
              </th>
              <th className="px-4 py-3 text-right" scope="col">
                Receita
              </th>
              <th className="px-4 py-3 text-right" scope="col">
                Meta
              </th>
              <th className="px-4 py-3 text-right" scope="col">
                Atingimento
              </th>
            </tr>
          </thead>
          <tbody className="divide-line divide-y">
            {projection.daily.map((day) => (
              <tr key={day.date}>
                <td className="text-ink px-4 py-3 text-sm">
                  {formatDate(day.date)}
                </td>
                <td
                  className="text-ink px-4 py-3 text-right text-sm font-semibold"
                  data-numeric
                >
                  {showMoney(day.summary.revenue)}
                </td>
                <td
                  className="text-ink px-4 py-3 text-right text-sm"
                  data-numeric
                >
                  {showMoney(day.summary.meta)}
                </td>
                <td
                  className="text-ink px-4 py-3 text-right text-sm"
                  data-numeric
                >
                  {showPercent(day.summary.achievement)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </section>
  );
}

export function QuickActions() {
  const actions = [
    { href: "/importacoes/nova", icon: FileUp, label: "Nova importação" },
    { href: "/acoes/nova", icon: ListTodo, label: "Nova ação" },
    { href: "/auditorias/nova", icon: AlertTriangle, label: "Nova auditoria" },
    { href: "/visitas/nova", icon: CalendarPlus, label: "Agendar visita" },
  ];
  return (
    <section aria-labelledby="actions-title" className="mt-8">
      <h2 className="text-ink text-base font-bold" id="actions-title">
        Ações rápidas
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map(({ href, icon: Icon, label }) => (
          <Link
            className="rounded-control border-line bg-surface hover:bg-surface-muted inline-flex min-h-9 items-center gap-2 border px-3 text-xs font-bold"
            href={href}
            key={label}
          >
            <Icon aria-hidden="true" className="text-accent size-3.5" />
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function NoImportsState() {
  return (
    <Card className="mt-7">
      <EmptyState
        action={
          <Link
            className="rounded-control border-accent bg-accent hover:bg-accent-hover inline-flex min-h-10 items-center px-4 text-sm font-semibold text-white"
            href="/importacoes/nova"
          >
            Importar primeira planilha
          </Link>
        }
        description="Nenhum dado comercial importado ainda. Importe uma planilha para acompanhar a rede."
        title="Nenhuma importação realizada"
      />
    </Card>
  );
}

export function NoMetricsState() {
  return (
    <Card className="mt-7">
      <EmptyState
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Link className="text-primary text-sm font-bold" href="/">
              Alterar período
            </Link>
            <Link
              className="text-primary text-sm font-bold"
              href="/importacoes/nova"
            >
              Importar dados
            </Link>
          </div>
        }
        description="Escolha outro período ou importe dados comerciais para continuar."
        title="Nenhum dado comercial encontrado para este período."
      />
    </Card>
  );
}
