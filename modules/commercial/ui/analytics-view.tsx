"use client";

import Link from "next/link";
import type {
  AnalyticsMetric,
  AnalyticsSummary,
  RankingRow,
} from "@/modules/commercial/analytics/commercial-analytics";
import { groupDaily } from "@/modules/commercial/analytics/commercial-analytics";
import {
  showMoney,
  showNumber,
  showPercent,
} from "@/modules/commercial/analytics/analytics-format";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/ui/table";

const labels = [
  "Venda",
  "Meta",
  "Atingimento",
  "LY",
  "Crescimento vs LY",
  "Ticket Médio (TM)",
  "Clientes atendidos (TC)",
  "Venda de Produtos",
] as const;
function value(summary: AnalyticsSummary, label: (typeof labels)[number]) {
  return label === "Venda"
    ? showMoney(summary.revenue)
    : label === "Meta"
      ? showMoney(summary.meta)
      : label === "Atingimento"
        ? showPercent(summary.achievement)
        : label === "LY"
          ? showMoney(summary.ly)
          : label === "Crescimento vs LY"
            ? showPercent(summary.growth)
            : label === "Ticket Médio (TM)"
              ? showMoney(summary.ticket)
              : label === "Clientes atendidos (TC)"
                ? showNumber(summary.transactionCount)
                : showMoney(summary.productSales);
}
function coverage(summary: AnalyticsSummary, label: (typeof labels)[number]) {
  const count =
    label === "Meta"
      ? summary.coverage.meta
      : label === "LY"
        ? summary.coverage.ly
        : label === "Clientes atendidos (TC)"
          ? summary.coverage.tc
          : summary.coverage.productSales;
  return `${count === summary.total ? "Cobertura" : "Parcial"}: ${count} de ${summary.total} registros`;
}
export function AnalyticsCards({ summary }: { summary: AnalyticsSummary }) {
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {labels.map((label) => (
          <Card className="p-4" key={label}>
            <p className="text-ink-muted text-xs">{label}</p>
            <p className="text-ink mt-1 text-xl font-bold" data-numeric>
              {value(summary, label)}
            </p>
            {["Meta", "LY", "Clientes atendidos (TC)", "Venda de Produtos"].includes(label) ? (
              <p className="text-ink-muted mt-1 text-[10px]">
                {coverage(summary, label)}
              </p>
            ) : null}
          </Card>
        ))}
      </div>
    </>
  );
}
export function DailyTable({ metrics }: { metrics: AnalyticsMetric[] }) {
  const days = groupDaily(metrics);
  if (!days.length)
    return (
      <TableContainer>
        <EmptyState
          action={
            <Link
              className="text-primary text-sm font-bold"
              href="/importacoes/nova"
            >
              Importar dados
            </Link>
          }
          description="Importe dados comerciais para acompanhar o desempenho neste período."
          title="Nenhum dado comercial encontrado para este período."
        />
      </TableContainer>
    );
  return (
    <TableContainer className="mt-7">
      <Table>
        <thead>
          <tr>
            {["Data", ...labels].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </tr>
        </thead>
        <tbody>
          {days.map(({ date, summary }) => (
            <TableRow key={date}>
              <TableCell>{date.split("-").reverse().join("/")}</TableCell>
              {labels.map((label) => (
                <TableCell key={label} data-numeric>
                  {value(summary, label)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableContainer>
  );
}
export function RankingTable({
  rows,
  startDate,
  endDate,
}: {
  rows: RankingRow[];
  startDate: string;
  endDate: string;
}) {
  if (!rows.length)
    return (
      <TableContainer>
        <EmptyState
          action={
            <Link
              className="text-primary text-sm font-bold"
              href="/importacoes/nova"
            >
              Importar dados
            </Link>
          }
          description="Importe dados comerciais para comparar unidades."
          title="Nenhum dado comercial encontrado para este período."
        />
      </TableContainer>
    );
  return (
    <>
      <TableContainer className="mt-6 hidden md:block">
        <Table>
          <thead>
            <tr>
              {["Posição", "Unidade", ...labels].map((label) => (
                <TableHead key={label}>{label}</TableHead>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <TableRow key={row.store.id}>
                <TableCell data-numeric>{index + 1}</TableCell>
                <TableCell>
                  <Link
                    className="text-primary font-bold"
                    href={`/indicadores?inicio=${startDate}&fim=${endDate}&unidade=${row.store.id}`}
                  >
                    {row.store.code}
                    <span className="text-ink-muted block text-xs font-medium">
                      {row.store.name}
                    </span>
                  </Link>
                </TableCell>
                {labels.map((label) => (
                  <TableCell key={label} data-numeric>
                    {value(row, label)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </tbody>
        </Table>
      </TableContainer>

      <div className="divide-line border-line bg-surface mt-6 divide-y border md:hidden">
        {rows.map((row, index) => (
          <Link
            className="hover:bg-surface-subtle block p-4 transition-colors"
            href={`/indicadores?inicio=${startDate}&fim=${endDate}&unidade=${row.store.id}`}
            key={row.store.id}
          >
            <div className="flex items-start gap-3">
              <span className="text-accent pt-0.5 text-sm font-bold" data-numeric>
                {index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-ink block truncate text-sm font-bold">
                  {row.store.code}
                </span>
                <span className="text-ink-muted block truncate text-xs">
                  {row.store.name}
                </span>
              </span>
              <span className="text-ink text-right text-sm font-bold" data-numeric>
                {value(row, "Venda")}
              </span>
            </div>
            <span className="text-ink-muted mt-3 grid grid-cols-3 gap-2 text-[11px]">
              <span>
                Meta
                <strong className="text-ink mt-0.5 block font-semibold" data-numeric>
                  {value(row, "Meta")}
                </strong>
              </span>
              <span>
                % meta
                <strong className="text-ink mt-0.5 block font-semibold" data-numeric>
                  {value(row, "Atingimento")}
                </strong>
              </span>
              <span>
                vs LY
                <strong className="text-ink mt-0.5 block font-semibold" data-numeric>
                  {value(row, "Crescimento vs LY")}
                </strong>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
