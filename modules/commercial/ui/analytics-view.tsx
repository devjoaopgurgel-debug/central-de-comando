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
  "Receita",
  "Meta",
  "Atingimento",
  "LY",
  "Crescimento vs LY",
  "Ticket Médio",
  "TC",
  "Venda de Produtos",
] as const;
function value(summary: AnalyticsSummary, label: (typeof labels)[number]) {
  return label === "Receita"
    ? showMoney(summary.revenue)
    : label === "Meta"
      ? showMoney(summary.meta)
      : label === "Atingimento"
        ? showPercent(summary.achievement)
        : label === "LY"
          ? showMoney(summary.ly)
          : label === "Crescimento vs LY"
            ? showPercent(summary.growth)
            : label === "Ticket Médio"
              ? showMoney(summary.ticket)
              : label === "TC"
                ? showNumber(summary.transactionCount)
                : showMoney(summary.productSales);
}
function coverage(summary: AnalyticsSummary, label: (typeof labels)[number]) {
  const count =
    label === "Meta"
      ? summary.coverage.meta
      : label === "LY"
        ? summary.coverage.ly
        : label === "TC"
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
            {["Meta", "LY", "TC", "Venda de Produtos"].includes(label) ? (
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
    <TableContainer className="mt-6">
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
  );
}
