import {
  IMPORT_FIELDS,
  IMPORT_FIELD_META,
  type CommercialImportDraft,
  type CommercialImportPreview,
  type CommercialImportPreviewRow,
  type ImportCell,
  type ImportColumnMapping,
  type ImportField,
  type ImportStore,
} from "@/modules/commercial/domain/commercial-import";

const EMPTY_MAPPING: ImportColumnMapping = {
  average_ticket: null,
  metric_date: null,
  product_sales: null,
  revenue: null,
  revenue_last_year: null,
  store: null,
  target_revenue: null,
  transaction_count: null,
};

export function normalizeImportText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isEmpty(value: ImportCell | undefined): boolean {
  return value === null || value === undefined || String(value).trim() === "";
}

function rawValue(value: ImportCell | undefined): string | null {
  return isEmpty(value) ? null : String(value).trim();
}

export function detectImportColumnMapping(
  headers: readonly string[],
): ImportColumnMapping {
  const mapping = { ...EMPTY_MAPPING };
  const usedIndexes = new Set<number>();

  for (const field of IMPORT_FIELDS) {
    const aliases = new Set(
      IMPORT_FIELD_META[field].aliases.map(normalizeImportText),
    );
    const index = headers.findIndex(
      (header, candidate) =>
        !usedIndexes.has(candidate) && aliases.has(normalizeImportText(header)),
    );
    if (index >= 0) {
      mapping[field] = index;
      usedIndexes.add(index);
    }
  }

  return mapping;
}

export function validateImportMapping(
  mapping: ImportColumnMapping,
  headerCount: number,
): string[] {
  const errors: string[] = [];
  const indexes = new Set<number>();

  for (const field of IMPORT_FIELDS) {
    const index = mapping[field];
    if (IMPORT_FIELD_META[field].required && index === null) {
      errors.push(`${IMPORT_FIELD_META[field].label} precisa ser mapeada.`);
    }
    if (index !== null && (index < 0 || index >= headerCount)) {
      errors.push(
        `${IMPORT_FIELD_META[field].label} possui uma coluna inválida.`,
      );
    }
    if (index !== null && indexes.has(index)) {
      errors.push("Uma mesma coluna não pode alimentar mais de um campo.");
    }
    if (index !== null) indexes.add(index);
  }

  return [...new Set(errors)];
}

export function parseCommercialDate(value: ImportCell | Date): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    const date = new Date(Date.UTC(1899, 11, 30) + value * 86_400_000);
    return Number.isNaN(date.getTime())
      ? null
      : date.toISOString().slice(0, 10);
  }

  const source = String(value ?? "").trim();
  let year = 0;
  let month = 0;
  let day = 0;
  const brazilian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(source);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(source);

  if (brazilian) {
    day = Number(brazilian[1]);
    month = Number(brazilian[2]);
    year = Number(brazilian[3]);
  } else if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
    day = Number(iso[3]);
  } else {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function parseBrazilianMoney(
  value: ImportCell | undefined,
): number | null {
  if (isEmpty(value)) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) &&
      value >= 0 &&
      Number.isSafeInteger(value * 100)
      ? value
      : null;
  }

  const source = String(value)
    .replace(/[\sR$]/g, "")
    .trim();
  if (!source || source.startsWith("-")) return null;
  const comma = source.lastIndexOf(",");
  const dot = source.lastIndexOf(".");
  const decimalIndex = Math.max(comma, dot);
  const integer = decimalIndex >= 0 ? source.slice(0, decimalIndex) : source;
  const decimal = decimalIndex >= 0 ? source.slice(decimalIndex + 1) : "";
  if (!/^\d{1,3}(?:[.,]\d{3})*$|^\d+$/.test(integer)) return null;
  if (decimal && !/^\d{1,2}$/.test(decimal)) return null;
  const centsText = `${integer.replace(/[.,]/g, "")}${decimal.padEnd(2, "0")}`;
  const cents = Number(centsText);
  if (!Number.isSafeInteger(cents)) return null;
  return cents / 100;
}

export function parseTransactionCount(
  value: ImportCell | undefined,
): number | null | "invalid" {
  if (isEmpty(value)) return null;
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 0 && value <= 2_147_483_647
      ? value
      : "invalid";
  }
  const source = String(value).trim();
  if (!/^\d+$/.test(source)) return "invalid";
  const parsed = Number(source);
  return parsed <= 2_147_483_647 ? parsed : "invalid";
}

function resolveStore(
  value: ImportCell | undefined,
  stores: readonly ImportStore[],
) {
  const reference = normalizeImportText(value);
  if (!reference) return null;
  const byCode = stores.filter(
    (store) => normalizeImportText(store.code) === reference,
  );
  if (byCode.length === 1) return byCode[0]!;
  const byName = stores.filter(
    (store) => normalizeImportText(store.name) === reference,
  );
  return byName.length === 1 ? byName[0]! : null;
}

function mappedValue(
  raw: readonly ImportCell[],
  mapping: ImportColumnMapping,
  field: ImportField,
) {
  const index = mapping[field];
  return index === null ? undefined : raw[index];
}

function createRow(
  raw: ImportCell[],
  rowNumber: number,
  mapping: ImportColumnMapping,
  stores: readonly ImportStore[],
): CommercialImportPreviewRow {
  const errors: CommercialImportPreviewRow["errors"] = [];
  const storeValue = mappedValue(raw, mapping, "store");
  const store = resolveStore(storeValue, stores);
  if (!rawValue(storeValue)) {
    errors.push({
      code: "STORE_REQUIRED",
      field: "store",
      message: "Unidade ausente.",
      rawValue: null,
    });
  } else if (!store) {
    errors.push({
      code: "STORE_NOT_FOUND",
      field: "store",
      message: "Unidade não encontrada.",
      rawValue: rawValue(storeValue),
    });
  }

  const dateValue = mappedValue(raw, mapping, "metric_date");
  const metricDate = parseCommercialDate(dateValue!);
  if (!rawValue(dateValue)) {
    errors.push({
      code: "DATE_REQUIRED",
      field: "metric_date",
      message: "Data ausente.",
      rawValue: null,
    });
  } else if (!metricDate) {
    errors.push({
      code: "DATE_INVALID",
      field: "metric_date",
      message: "Data inválida.",
      rawValue: rawValue(dateValue),
    });
  }

  const moneyFields = [
    "revenue",
    "target_revenue",
    "revenue_last_year",
    "average_ticket",
    "product_sales",
  ] as const;
  const money: Record<(typeof moneyFields)[number], number | null> = {
    average_ticket: null,
    product_sales: null,
    revenue: null,
    revenue_last_year: null,
    target_revenue: null,
  };
  for (const field of moneyFields) {
    const value = mappedValue(raw, mapping, field);
    const parsed = parseBrazilianMoney(value);
    if (field === "revenue" && !rawValue(value)) {
      errors.push({
        code: "REVENUE_REQUIRED",
        field,
        message: "Receita ausente.",
        rawValue: null,
      });
    } else if (!isEmpty(value) && parsed === null) {
      errors.push({
        code: "MONEY_INVALID",
        field,
        message: `${IMPORT_FIELD_META[field].label} deve ser um valor monetário não negativo.`,
        rawValue: rawValue(value),
      });
    }
    money[field] = parsed;
  }

  const tcValue = mappedValue(raw, mapping, "transaction_count");
  const transactionCount = parseTransactionCount(tcValue);
  if (transactionCount === "invalid") {
    errors.push({
      code: "TC_INVALID",
      field: "transaction_count",
      message: "TC deve ser um número inteiro não negativo.",
      rawValue: rawValue(tcValue),
    });
  }
  const validTransactionCount =
    transactionCount === "invalid" ? null : transactionCount;

  return {
    errors,
    metric:
      errors.length || !store || !metricDate || money.revenue === null
        ? null
        : {
            average_ticket: money.average_ticket,
            metric_date: metricDate,
            product_sales: money.product_sales,
            revenue: money.revenue,
            revenue_last_year: money.revenue_last_year,
            store_id: store.id,
            target_revenue: money.target_revenue,
            transaction_count: validTransactionCount,
          },
    raw,
    rowNumber,
  };
}

export function previewCommercialImport(
  draft: CommercialImportDraft,
  stores: readonly ImportStore[],
): CommercialImportPreview {
  const mappingErrors = validateImportMapping(
    draft.mapping,
    draft.headers.length,
  );
  const usefulRows = draft.rows.filter((row) =>
    row.some((cell) => !isEmpty(cell)),
  );
  if (mappingErrors.length) {
    return {
      invalidRows: [],
      mappingErrors,
      totalRows: usefulRows.length,
      validRows: [],
    };
  }

  const rows = usefulRows.map((row, index) =>
    createRow(row, index + 2, draft.mapping, stores),
  );
  const keys = new Map<string, CommercialImportPreviewRow[]>();
  for (const row of rows) {
    if (!row.metric) continue;
    const key = `${row.metric.store_id}:${row.metric.metric_date}`;
    keys.set(key, [...(keys.get(key) ?? []), row]);
  }
  for (const duplicated of keys.values()) {
    if (duplicated.length < 2) continue;
    for (const row of duplicated) {
      row.errors.push({
        code: "DUPLICATE_STORE_DATE",
        field: "row",
        message: "A mesma unidade e data aparecem mais de uma vez no arquivo.",
        rawValue: null,
      });
      row.metric = null;
    }
  }

  return {
    invalidRows: rows.filter((row) => row.errors.length > 0),
    mappingErrors,
    totalRows: rows.length,
    validRows: rows.filter((row) => row.errors.length === 0),
  };
}
