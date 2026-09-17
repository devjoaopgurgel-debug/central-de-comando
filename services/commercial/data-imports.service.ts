import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import { buildCommercialMetricUpsertPayload } from "@/modules/commercial/application/build-commercial-metric-upsert";
import { classifyCommercialMetricOperations } from "@/modules/commercial/application/classify-commercial-metric-operations";
import { getCompletedImportStatus } from "@/modules/commercial/application/classify-commercial-metric-operations";
import { previewCommercialImport } from "@/modules/commercial/application/parse-commercial-import";
import type {
  CommercialImportDraft,
  CommercialImportPreview,
} from "@/modules/commercial/domain/commercial-import";
import {
  COMMERCIAL_METRIC_CONFLICT_TARGET,
  type CommercialMetricInput,
} from "@/modules/commercial/domain/commercial-metric";
import type {
  DataImport,
  DataImportError,
} from "@/modules/commercial/domain/data-import";
import { commercialImportDraftSchema } from "@/schemas/commercial-import.schema";

type ImportFailure = {
  message: string;
  reason: "invalid_input" | "not_found" | "service_error" | "unauthenticated";
  success: false;
};

type AuthenticatedClient = Awaited<ReturnType<typeof createClient>>;

export type DataImportListResult =
  { imports: DataImport[]; success: true } | ImportFailure;
export type DataImportDetailResult =
  | { errors: DataImportError[]; import: DataImport; success: true }
  | ImportFailure;
export type DataImportPreviewResult =
  { preview: CommercialImportPreview; success: true } | ImportFailure;
export type DataImportConfirmResult =
  | { importId: string; status: DataImport["status"]; success: true }
  | ImportFailure;

function failure(
  reason: ImportFailure["reason"],
  message: string,
): ImportFailure {
  return { message, reason, success: false };
}

async function authenticatedClient(): Promise<
  AuthenticatedClient | ImportFailure
> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) {
    return failure("unauthenticated", "Sua sessão expirou. Entre novamente.");
  }
  return supabase;
}

function isFailure(
  value: AuthenticatedClient | ImportFailure,
): value is ImportFailure {
  return "success" in value && !value.success;
}

async function buildPreview(
  supabase: AuthenticatedClient,
  draft: CommercialImportDraft,
): Promise<CommercialImportPreview | ImportFailure> {
  const { data: stores, error } = await supabase
    .from("stores")
    .select("id, code, name");
  if (error) {
    return failure(
      "service_error",
      "Não foi possível consultar as unidades para validar a importação.",
    );
  }
  return previewCommercialImport(draft, stores ?? []);
}

function parseDraft(value: unknown): CommercialImportDraft | ImportFailure {
  const parsed = commercialImportDraftSchema.safeParse(value);
  return parsed.success
    ? parsed.data
    : failure("invalid_input", "O arquivo ou mapeamento informado é inválido.");
}

export async function previewDataImport(
  value: unknown,
): Promise<DataImportPreviewResult> {
  const draft = parseDraft(value);
  if ("success" in draft) return draft;
  try {
    const supabase = await authenticatedClient();
    if (isFailure(supabase)) return supabase;
    const preview = await buildPreview(supabase, draft);
    return "success" in preview ? preview : { preview, success: true };
  } catch {
    return failure(
      "service_error",
      "Não foi possível validar a importação agora. Tente novamente.",
    );
  }
}

export async function listDataImports(
  options: { limit?: number } = {},
): Promise<DataImportListResult> {
  try {
    const supabase = await authenticatedClient();
    if (isFailure(supabase)) return supabase;
    let query = supabase
      .from("data_imports")
      .select("*")
      .order("created_at", { ascending: false });
    if (options.limit) query = query.limit(options.limit);
    const { data, error } = await query;
    return error
      ? failure(
          "service_error",
          "Não foi possível carregar o histórico de importações.",
        )
      : { imports: data ?? [], success: true };
  } catch {
    return failure(
      "service_error",
      "Não foi possível carregar o histórico de importações.",
    );
  }
}

export async function getDataImport(
  id: string,
): Promise<DataImportDetailResult> {
  if (!z.string().uuid().safeParse(id).success) {
    return failure("not_found", "A importação informada não existe.");
  }
  try {
    const supabase = await authenticatedClient();
    if (isFailure(supabase)) return supabase;
    const { data: importData, error: importError } = await supabase
      .from("data_imports")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (importError)
      return failure(
        "service_error",
        "Não foi possível carregar esta importação.",
      );
    if (!importData)
      return failure("not_found", "A importação informada não foi encontrada.");
    const { data: errors, error: errorsError } = await supabase
      .from("data_import_errors")
      .select("*")
      .eq("import_id", id)
      .order("row_number", { ascending: true });
    return errorsError
      ? failure(
          "service_error",
          "Não foi possível carregar os erros desta importação.",
        )
      : { errors: errors ?? [], import: importData, success: true };
  } catch {
    return failure(
      "service_error",
      "Não foi possível carregar esta importação.",
    );
  }
}

async function existingMetricKeys(
  supabase: AuthenticatedClient,
  metrics: readonly CommercialMetricInput[],
): Promise<Set<string> | ImportFailure> {
  const storeIds = [...new Set(metrics.map((metric) => metric.store_id))];
  const dates = [...new Set(metrics.map((metric) => metric.metric_date))];
  const existing = new Set<string>();
  for (let storeStart = 0; storeStart < storeIds.length; storeStart += 100) {
    const storeBatch = storeIds.slice(storeStart, storeStart + 100);
    for (let dateStart = 0; dateStart < dates.length; dateStart += 100) {
      const dateBatch = dates.slice(dateStart, dateStart + 100);
      const { data, error } = await supabase
        .from("commercial_metrics")
        .select("store_id, metric_date")
        .in("store_id", storeBatch)
        .in("metric_date", dateBatch);
      if (error) {
        return failure(
          "service_error",
          "Não foi possível conferir métricas já importadas.",
        );
      }
      for (const row of data ?? [])
        existing.add(`${row.store_id}:${row.metric_date}`);
    }
  }
  return existing;
}

async function failImport(
  supabase: AuthenticatedClient,
  importId: string,
): Promise<ImportFailure> {
  await supabase
    .from("data_imports")
    .update({
      completed_at: new Date().toISOString(),
      failure_message:
        "Não foi possível concluir a importação. Tente novamente.",
      status: "FAILED",
    })
    .eq("id", importId);
  return failure(
    "service_error",
    "Não foi possível concluir a importação. Tente novamente.",
  );
}

export async function confirmDataImport(
  value: unknown,
): Promise<DataImportConfirmResult> {
  const draft = parseDraft(value);
  if ("success" in draft) return draft;
  try {
    const supabase = await authenticatedClient();
    if (isFailure(supabase)) return supabase;
    const preview = await buildPreview(supabase, draft);
    if ("success" in preview) return preview;
    if (preview.mappingErrors.length || preview.validRows.length === 0) {
      return failure(
        "invalid_input",
        "Corrija o mapeamento e as linhas do arquivo antes de confirmar.",
      );
    }

    const { data: batch, error: batchError } = await supabase
      .from("data_imports")
      .insert({
        import_type: "COMMERCIAL_METRICS",
        original_file_name: draft.fileName,
        status: "PROCESSING",
        total_rows: preview.totalRows,
      })
      .select("id")
      .single();
    if (batchError || !batch) {
      return failure("service_error", "Não foi possível iniciar a importação.");
    }

    const metrics = preview.validRows.map((row) => ({
      ...row.metric!,
      data_import_id: batch.id,
    }));
    const existing = await existingMetricKeys(supabase, metrics);
    if ("success" in existing) return failImport(supabase, batch.id);
    const { insertedRows, updatedRows } = classifyCommercialMetricOperations(
      metrics,
      existing,
    );

    for (let start = 0; start < metrics.length; start += 500) {
      const payload = buildCommercialMetricUpsertPayload(
        metrics.slice(start, start + 500),
      );
      const { error } = await supabase
        .from("commercial_metrics")
        .upsert(payload, { onConflict: COMMERCIAL_METRIC_CONFLICT_TARGET });
      if (error) return failImport(supabase, batch.id);
    }

    const errors = preview.invalidRows.flatMap((row) =>
      row.errors.map((item) => ({
        error_code: item.code,
        error_message: item.message,
        field_name: item.field === "row" ? null : item.field,
        import_id: batch.id,
        raw_value: item.rawValue,
        row_number: row.rowNumber,
      })),
    );
    for (let start = 0; start < errors.length; start += 500) {
      const { error } = await supabase
        .from("data_import_errors")
        .insert(errors.slice(start, start + 500));
      if (error) return failImport(supabase, batch.id);
    }

    const status = getCompletedImportStatus(preview.invalidRows.length);
    const { error: completionError } = await supabase
      .from("data_imports")
      .update({
        completed_at: new Date().toISOString(),
        inserted_rows: insertedRows,
        rejected_rows: preview.invalidRows.length,
        status,
        updated_rows: updatedRows,
      })
      .eq("id", batch.id);
    if (completionError) return failImport(supabase, batch.id);

    return { importId: batch.id, status, success: true };
  } catch {
    return failure(
      "service_error",
      "Não foi possível concluir a importação. Tente novamente.",
    );
  }
}
