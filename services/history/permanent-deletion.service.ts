import "server-only";

import { createSecretClient } from "@/lib/supabase/secret";
import { type HistoryEntityType } from "@/modules/history/domain/history";

export type PermanentDeletionItem = { entity_id: string; entity_type: HistoryEntityType };

const failure = (message: string) => ({ message, success: false as const });

export async function permanentlyDeleteRecords(input: {
  actorUserId: string;
  items: PermanentDeletionItem[];
}) {
  try {
    const supabase = createSecretClient();
    const { data, error } = await supabase.rpc("permanently_delete_soft_deleted_records", {
      p_actor_user_id: input.actorUserId,
      p_items: input.items,
    });
    return error || typeof data !== "number"
      ? failure("Não foi possível excluir permanentemente os itens selecionados.")
      : { deletedCount: data, success: true as const };
  } catch {
    return failure("Não foi possível concluir a exclusão permanente. Verifique a configuração do servidor e tente novamente.");
  }
}

export async function permanentlyDeleteDocument(input: { actorUserId: string; documentId: string }) {
  try {
    const supabase = createSecretClient();
    const { data: filePath, error } = await supabase.rpc("permanently_delete_soft_deleted_document", {
      p_actor_user_id: input.actorUserId,
      p_document_id: input.documentId,
    });
    if (error || !filePath) return failure("Não foi possível excluir permanentemente este documento.");
    const remove = async () => supabase.storage.from("unit-documents").remove([filePath]);
    let storage = await remove();
    if (storage.error) storage = await remove();
    return storage.error
      ? { cleanupPending: true, success: true as const }
      : { cleanupPending: false, success: true as const };
  } catch {
    return failure("Não foi possível concluir a exclusão permanente. Verifique a configuração do servidor e tente novamente.");
  }
}

export async function purgeChangeHistory(input: { actorUserId: string; clearAll?: boolean; eventIds?: string[] }) {
  try {
    const supabase = createSecretClient();
    const { data, error } = await supabase.rpc("purge_change_history_events", {
      p_actor_user_id: input.actorUserId,
      p_clear_all: input.clearAll ?? false,
      p_event_ids: input.eventIds ?? null,
    });
    return error || typeof data !== "number"
      ? failure("Não foi possível limpar o histórico de atividades.")
      : { deletedCount: data, success: true as const };
  } catch {
    return failure("Não foi possível limpar o histórico de atividades. Verifique a configuração do servidor e tente novamente.");
  }
}
