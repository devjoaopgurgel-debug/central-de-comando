import readXlsxFile from "read-excel-file/browser";

import type { ImportCell } from "@/modules/commercial/domain/commercial-import";

export type ParsedImportSheet = {
  name: string;
  rows: ImportCell[][];
};

export type ParsedImportFile = {
  extension: "csv" | "xlsx";
  sheets: ParsedImportSheet[];
};

function normalizeCell(value: unknown): ImportCell {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "boolean" || typeof value === "number") return value;
  return String(value).trim();
}

export function parseCsv(text: string): ImportCell[][] {
  const rows: ImportCell[][] = [];
  let cell = "";
  let delimiter = ",";
  let quoted = false;
  let row: ImportCell[] = [];
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  if (firstLine.split(";").length > firstLine.split(",").length)
    delimiter = ";";

  const pushCell = () => {
    row.push(cell.trim() === "" ? null : cell.trim());
    cell = "";
  };
  const pushRow = () => {
    pushCell();
    if (row.some((value) => value !== null)) rows.push(row);
    row = [];
  };

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]!;
    const next = text[index + 1];
    if (character === '"') {
      if (quoted && next === '"') {
        cell += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === delimiter && !quoted) {
      pushCell();
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      pushRow();
    } else {
      cell += character;
    }
  }
  if (cell.length || row.length) pushRow();
  return rows;
}

export async function readImportFile(file: File): Promise<ParsedImportFile> {
  const extension = file.name.toLocaleLowerCase().endsWith(".csv")
    ? "csv"
    : file.name.toLocaleLowerCase().endsWith(".xlsx")
      ? "xlsx"
      : null;
  if (!extension) throw new Error("Selecione um arquivo CSV ou XLSX.");

  if (extension === "csv") {
    return {
      extension,
      sheets: [{ name: "CSV", rows: parseCsv(await file.text()) }],
    };
  }

  const sheets = await readXlsxFile(file);
  return {
    extension,
    sheets: sheets.map((sheet) => ({
      name: sheet.sheet,
      rows: sheet.data.map((row) => row.map(normalizeCell)),
    })),
  };
}
