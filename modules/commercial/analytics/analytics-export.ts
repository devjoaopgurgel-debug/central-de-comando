import type {
  AnalyticsSummary,
  RankingRow,
} from "@/modules/commercial/analytics/commercial-analytics";

export type ExportValue = number | string | null;
export type ExportRow = Record<string, ExportValue>;

const fields = [
  "Receita",
  "Meta",
  "Atingimento",
  "LY",
  "Crescimento vs LY",
  "Ticket Médio",
  "TC",
  "Venda de Produtos",
] as const;

function summaryFields(summary: AnalyticsSummary): ExportRow {
  return {
    Atingimento: summary.achievement,
    "Crescimento vs LY": summary.growth,
    LY: summary.ly,
    Meta: summary.meta,
    Receita: summary.revenue,
    TC: summary.transactionCount,
    "Ticket Médio": summary.ticket,
    "Venda de Produtos": summary.productSales,
  };
}

export function dailyExportRows(
  days: readonly { date: string; summary: AnalyticsSummary }[],
) {
  return days.map(({ date, summary }) => ({
    Data: date,
    ...summaryFields(summary),
  }));
}

export function rankingExportRows(rows: readonly RankingRow[]) {
  return rows.map((row, index) => ({
    Posição: index + 1,
    Unidade: `${row.store.code} · ${row.store.name}`,
    ...summaryFields(row),
  }));
}

export const dailyExportHeaders = ["Data", ...fields] as const;
export const rankingExportHeaders = ["Posição", "Unidade", ...fields] as const;

function escapeCsv(value: ExportValue) {
  const text = value === null ? "" : String(value).replaceAll('"', '""');
  return `"${text}"`;
}

export function buildCsv(
  headers: readonly string[],
  rows: readonly ExportRow[],
) {
  return [
    headers.map(escapeCsv).join(";"),
    ...rows.map((row) =>
      headers.map((header) => escapeCsv(row[header] ?? null)).join(";"),
    ),
  ].join("\r\n");
}
