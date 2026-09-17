import type { Database } from "@/lib/supabase/database.types";

export type DataImport = Database["public"]["Tables"]["data_imports"]["Row"];
export type DataImportError =
  Database["public"]["Tables"]["data_import_errors"]["Row"];
export type DataImportStatus =
  Database["public"]["Enums"]["data_import_status"];
export type DataImportType = Database["public"]["Enums"]["data_import_type"];

export const DATA_IMPORT_STATUSES = [
  "PROCESSING",
  "COMPLETED",
  "COMPLETED_WITH_ERRORS",
  "FAILED",
] as const satisfies readonly DataImportStatus[];

export const DATA_IMPORT_TYPES = [
  "COMMERCIAL_METRICS",
] as const satisfies readonly DataImportType[];
