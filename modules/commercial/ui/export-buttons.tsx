"use client";

import { Download } from "lucide-react";

import {
  buildCsv,
  type ExportRow,
} from "@/modules/commercial/analytics/analytics-export";

type ExportButtonsProps = {
  fileName: string;
  headers: readonly string[];
  rows: readonly ExportRow[];
};

function downloadCsv(
  fileName: string,
  headers: readonly string[],
  rows: readonly ExportRow[],
) {
  const content = `\uFEFF${buildCsv(headers, rows)}`;
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${fileName}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function downloadXlsx(
  fileName: string,
  headers: readonly string[],
  rows: readonly ExportRow[],
) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const workbook = writeXlsxFile([
    headers.map((value) => ({ fontWeight: "bold", value })),
    ...rows.map((row) =>
      headers.map((header) => ({ value: row[header] ?? "" })),
    ),
  ]);
  await workbook.toFile(`${fileName}.xlsx`);
}

export function ExportButtons({ fileName, headers, rows }: ExportButtonsProps) {
  const disabled = rows.length === 0;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button
        className="rounded-control border-line bg-surface hover:bg-surface-muted inline-flex min-h-9 items-center gap-2 border px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        onClick={() => downloadCsv(fileName, headers, rows)}
        type="button"
      >
        <Download aria-hidden="true" size={14} />
        Exportar CSV
      </button>
      <button
        className="rounded-control border-line bg-surface hover:bg-surface-muted inline-flex min-h-9 items-center gap-2 border px-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        onClick={() => void downloadXlsx(fileName, headers, rows)}
        type="button"
      >
        <Download aria-hidden="true" size={14} />
        Exportar XLSX
      </button>
    </div>
  );
}
