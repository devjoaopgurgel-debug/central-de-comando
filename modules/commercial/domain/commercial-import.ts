import type { CommercialMetricInput } from "@/modules/commercial/domain/commercial-metric";

export const IMPORT_FIELDS = [
  "store",
  "metric_date",
  "revenue",
  "target_revenue",
  "revenue_last_year",
  "average_ticket",
  "transaction_count",
  "product_sales",
] as const;

export type ImportField = (typeof IMPORT_FIELDS)[number];
export type ImportCell = boolean | number | string | null;
export type ImportColumnMapping = Record<ImportField, number | null>;

export type CommercialImportDraft = {
  fileName: string;
  headers: string[];
  mapping: ImportColumnMapping;
  rows: ImportCell[][];
};

export type ImportStore = { code: string; id: string; name: string };

export type CommercialImportRowError = {
  code: string;
  field: ImportField | "row";
  message: string;
  rawValue: string | null;
};

export type CommercialImportPreviewRow = {
  errors: CommercialImportRowError[];
  metric: CommercialMetricInput | null;
  raw: ImportCell[];
  rowNumber: number;
};

export type CommercialImportPreview = {
  invalidRows: CommercialImportPreviewRow[];
  mappingErrors: string[];
  totalRows: number;
  validRows: CommercialImportPreviewRow[];
};

export const IMPORT_FIELD_META: Record<
  ImportField,
  { aliases: readonly string[]; label: string; required: boolean }
> = {
  store: {
    aliases: [
      "unidade",
      "loja",
      "codigo",
      "código",
      "codigo unidade",
      "código unidade",
      "store",
      "store code",
    ],
    label: "Unidade",
    required: true,
  },
  metric_date: {
    aliases: ["data", "date", "dia"],
    label: "Data",
    required: true,
  },
  revenue: {
    aliases: ["receita", "venda", "vendas", "faturamento", "revenue"],
    label: "Receita",
    required: true,
  },
  target_revenue: {
    aliases: ["meta", "meta vendas", "meta venda", "target", "target revenue"],
    label: "Meta",
    required: false,
  },
  revenue_last_year: {
    aliases: [
      "ly",
      "ano anterior",
      "venda ano anterior",
      "receita ano anterior",
      "last year",
    ],
    label: "LY",
    required: false,
  },
  average_ticket: {
    aliases: ["ticket medio", "ticket médio", "tm", "average ticket"],
    label: "Ticket médio",
    required: false,
  },
  transaction_count: {
    aliases: ["tc", "transacoes", "transações", "transactions"],
    label: "TC",
    required: false,
  },
  product_sales: {
    aliases: [
      "produto",
      "produtos",
      "venda produtos",
      "venda de produtos",
      "product sales",
    ],
    label: "Venda de produtos",
    required: false,
  },
};
