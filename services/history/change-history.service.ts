import "server-only";

import { createClient } from "@/lib/supabase/server";
import { HISTORY_ENTITY_LABELS, historyRecordLabel, type ChangeHistoryRecord, type HistoryEntityType } from "@/modules/history/domain/history";

export { HISTORY_ENTITY_LABELS, historyRecordLabel, type ChangeHistoryRecord, type HistoryEntityType } from "@/modules/history/domain/history";

const unavailable = (message = "Histórico indisponível no momento. Tente novamente.") => ({
  message,
  success: false as const,
});

async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}

function isEntityType(value: string): value is HistoryEntityType {
  return value in HISTORY_ENTITY_LABELS;
}

export async function listChangeHistory(filters: {
  entityType?: HistoryEntityType;
  onlyDeleted?: boolean;
  q?: string;
} = {}) {
  const supabase = await client();
  if (!supabase) return unavailable();
  if (filters.onlyDeleted) {
    let deletedQuery = supabase
      .from("soft_deleted_records")
      .select("entity_type, entity_id, record_name, store_name, deleted_at")
      .order("deleted_at", { ascending: false });
    if (filters.entityType) deletedQuery = deletedQuery.eq("entity_type", filters.entityType);
    const { data, error } = await deletedQuery;
    if (error) return unavailable();
    const items = (data ?? [])
      .filter((item) => isEntityType(item.entity_type))
      .map((item) => ({
        action: "DELETED" as const,
        after_data: { name: `${item.store_name ? `${item.store_name} · ` : ""}${item.record_name}` },
        before_data: null,
        entity_id: item.entity_id,
        entity_type: item.entity_type as HistoryEntityType,
        id: `deleted-${item.entity_type}-${item.entity_id}`,
        occurred_at: item.deleted_at,
      }))
      .filter((item) => !filters.q || historyRecordLabel(item).toLowerCase().includes(filters.q.toLowerCase()));
    return { items, success: true as const };
  }
  let query = supabase
    .from("change_history")
    .select("id, entity_type, entity_id, action, before_data, after_data, occurred_at")
    .order("occurred_at", { ascending: false })
    .limit(100);
  if (filters.entityType) query = query.eq("entity_type", filters.entityType);
  const { data, error } = await query;
  if (error) return unavailable();
  const items = (data ?? [])
    .filter((item) => isEntityType(item.entity_type))
    .map((item) => item as ChangeHistoryRecord)
    .filter((item) => {
      if (!filters.q) return true;
      return `${HISTORY_ENTITY_LABELS[item.entity_type]} ${historyRecordLabel(item)}`
        .toLowerCase()
        .includes(filters.q.toLowerCase());
    });
  return { items, success: true as const };
}

export async function softDeleteRecord(entityType: HistoryEntityType, id: string) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase.rpc("soft_delete_record", {
    p_entity_id: id,
    p_entity_type: entityType,
  });
  return error || !data
    ? unavailable("Não foi possível excluir este item. Tente novamente.")
    : { success: true as const };
}

export async function restoreSoftDeletedRecord(entityType: HistoryEntityType, id: string) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase.rpc("restore_soft_deleted_record", {
    p_entity_id: id,
    p_entity_type: entityType,
  });
  return error || !data
    ? unavailable(
        "Este item não pôde ser restaurado porque existe um conflito com um registro atual.",
      )
    : { success: true as const };
}

export async function restoreHistoryVersion(id: string) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase.rpc("restore_history_version", {
    p_history_id: id,
  });
  return error || !data
    ? unavailable("Esta versão não pode ser restaurada com segurança.")
    : { success: true as const };
}
