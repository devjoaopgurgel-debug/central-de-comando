import "server-only";

import { createClient } from "@/lib/supabase/server";
import { buildCommercialMetricUpsertPayload } from "@/modules/commercial/application/build-commercial-metric-upsert";
import {
  COMMERCIAL_METRIC_CONFLICT_TARGET,
  type CommercialMetric,
  type CommercialMetricInput,
  type CommercialMetricListFilters,
} from "@/modules/commercial/domain/commercial-metric";
import {
  commercialMetricBatchSchema,
  commercialMetricKeySchema,
  commercialMetricListFiltersSchema,
} from "@/schemas/commercial-metric.schema";

type CommercialMetricFailureReason =
  "invalid_input" | "not_found" | "service_error" | "unauthenticated";

type CommercialMetricFailure = {
  message: string;
  reason: CommercialMetricFailureReason;
  success: false;
};

type AuthenticatedClientResult =
  | {
      failure: CommercialMetricFailure;
      success: false;
    }
  | {
      success: true;
      supabase: Awaited<ReturnType<typeof createClient>>;
    };

export type CommercialMetricListResult =
  { metrics: CommercialMetric[]; success: true } | CommercialMetricFailure;

export type CommercialMetricDetailResult =
  { metric: CommercialMetric; success: true } | CommercialMetricFailure;

export type CommercialMetricUpsertResult =
  { metrics: CommercialMetric[]; success: true } | CommercialMetricFailure;

async function getAuthenticatedClient(): Promise<AuthenticatedClientResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    const unavailable =
      error.status === 0 ||
      (typeof error.status === "number" && error.status >= 500) ||
      error.name === "AuthRetryableFetchError";

    return {
      failure: {
        message: unavailable
          ? "O serviço comercial está indisponível. Tente novamente."
          : "Sua sessão expirou. Entre novamente.",
        reason: unavailable
          ? ("service_error" as const)
          : ("unauthenticated" as const),
        success: false as const,
      },
      success: false,
    };
  }

  if (!data?.claims?.sub) {
    return {
      failure: {
        message: "Sua sessão expirou. Entre novamente.",
        reason: "unauthenticated" as const,
        success: false as const,
      },
      success: false,
    };
  }

  return { success: true, supabase };
}

function serviceFailure(): CommercialMetricFailure {
  return {
    message: "Não foi possível acessar os dados comerciais. Tente novamente.",
    reason: "service_error",
    success: false,
  };
}

export async function listCommercialMetrics(
  filters: CommercialMetricListFilters = {},
): Promise<CommercialMetricListResult> {
  const parsedFilters = commercialMetricListFiltersSchema.safeParse(filters);
  if (!parsedFilters.success) {
    return {
      message: "Os filtros comerciais informados são inválidos.",
      reason: "invalid_input",
      success: false,
    };
  }

  try {
    const access = await getAuthenticatedClient();
    if (!access.success) return access.failure;

    let query = access.supabase
      .from("commercial_metrics")
      .select("*")
      .order("metric_date", { ascending: false })
      .order("store_id", { ascending: true });

    if (parsedFilters.data.storeId) {
      query = query.eq("store_id", parsedFilters.data.storeId);
    }
    if (parsedFilters.data.dateFrom) {
      query = query.gte("metric_date", parsedFilters.data.dateFrom);
    }
    if (parsedFilters.data.dateTo) {
      query = query.lte("metric_date", parsedFilters.data.dateTo);
    }

    const { data, error } = await query;
    return error ? serviceFailure() : { metrics: data ?? [], success: true };
  } catch {
    return serviceFailure();
  }
}

export async function getCommercialMetric(
  storeId: string,
  metricDate: string,
): Promise<CommercialMetricDetailResult> {
  const key = commercialMetricKeySchema.safeParse({
    metric_date: metricDate,
    store_id: storeId,
  });
  if (!key.success) {
    return {
      message: "A unidade ou a data comercial informada é inválida.",
      reason: "invalid_input",
      success: false,
    };
  }

  try {
    const access = await getAuthenticatedClient();
    if (!access.success) return access.failure;

    const { data, error } = await access.supabase
      .from("commercial_metrics")
      .select("*")
      .eq("store_id", key.data.store_id)
      .eq("metric_date", key.data.metric_date)
      .maybeSingle();

    if (error) return serviceFailure();
    if (!data) {
      return {
        message: "Não há métrica para esta unidade e data.",
        reason: "not_found",
        success: false,
      };
    }

    return { metric: data, success: true };
  } catch {
    return serviceFailure();
  }
}

export async function upsertCommercialMetrics(
  metrics: readonly CommercialMetricInput[],
): Promise<CommercialMetricUpsertResult> {
  const parsedMetrics = commercialMetricBatchSchema.safeParse(metrics);
  if (!parsedMetrics.success) {
    return {
      message: "O lote contém métricas comerciais inválidas ou duplicadas.",
      reason: "invalid_input",
      success: false,
    };
  }

  try {
    const access = await getAuthenticatedClient();
    if (!access.success) return access.failure;

    const payload = buildCommercialMetricUpsertPayload(parsedMetrics.data);
    const { data, error } = await access.supabase
      .from("commercial_metrics")
      .upsert(payload, { onConflict: COMMERCIAL_METRIC_CONFLICT_TARGET })
      .select("*");

    return error ? serviceFailure() : { metrics: data ?? [], success: true };
  } catch {
    return serviceFailure();
  }
}
