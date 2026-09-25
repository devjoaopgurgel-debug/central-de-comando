"use server";

import { revalidatePath } from "next/cache";
import { type HistoryEntityType } from "@/modules/history/domain/history";
import { restoreHistoryVersion, restoreSoftDeletedRecord } from "@/services/history/change-history.service";
import { permanentlyDeleteDocument, permanentlyDeleteRecords, purgeChangeHistory } from "@/services/history/permanent-deletion.service";
import { createClient } from "@/lib/supabase/server";
import { verifyCurrentUserPassword } from "@/lib/supabase/reauthenticate";

function refresh() {
  revalidatePath("/historico");
  revalidatePath("/");
  revalidatePath("/unidades");
  revalidatePath("/acoes");
  revalidatePath("/auditorias");
  revalidatePath("/visitas");
  revalidatePath("/agenda");
  revalidatePath("/manutencoes");
  revalidatePath("/documentos");
  revalidatePath("/fornecedores");
  revalidatePath("/checklists");
  revalidatePath("/cadastros");
}

export async function restoreDeletedRecordAction(entityType: HistoryEntityType, id: string, _state: { message?: string }) {
  void _state;
  const result = await restoreSoftDeletedRecord(entityType, id);
  if (result.success) refresh();
  return result.success ? {} : { message: result.message };
}

export async function restoreHistoryVersionAction(id: string, _state: { message?: string }) {
  void _state;
  const result = await restoreHistoryVersion(id);
  if (result.success) refresh();
  return result.success ? {} : { message: result.message };
}

async function reauthenticate(password: string) {
  if (!password) return { message: "Digite sua senha atual.", success: false as const };
  const supabase = await createClient();
  const { data: userData, error } = await supabase.auth.getUser();
  const user = userData.user;
  if (error || !user?.email) return { message: "Sua sessão expirou. Entre novamente para continuar.", success: false as const };
  const verified = await verifyCurrentUserPassword({ email: user.email, expectedUserId: user.id, password });
  return verified ? { userId: user.id, success: true as const } : { message: "Senha incorreta. Nenhum item foi excluído.", success: false as const };
}

const unexpectedPermanentDeletionFailure = () => ({
  message: "Não foi possível concluir a exclusão permanente. Tente novamente.",
  success: false as const,
});

export async function permanentlyDeleteRecordsAction(items: { entity_id: string; entity_type: HistoryEntityType }[], password: string) {
  try {
    const session = await reauthenticate(password);
    if (!session.success) return session;
    if (items.some((item) => item.entity_type === "document")) return { message: "Exclua documentos permanentemente um por vez para garantir a limpeza segura do arquivo.", success: false as const };
    const result = await permanentlyDeleteRecords({ actorUserId: session.userId, items });
    if (result.success) refresh();
    return result;
  } catch {
    return unexpectedPermanentDeletionFailure();
  }
}

export async function permanentlyDeleteDocumentAction(documentId: string, password: string) {
  try {
    const session = await reauthenticate(password);
    if (!session.success) return session;
    const result = await permanentlyDeleteDocument({ actorUserId: session.userId, documentId });
    if (result.success) refresh();
    return result;
  } catch {
    return unexpectedPermanentDeletionFailure();
  }
}

export async function purgeChangeHistoryAction(eventIds: string[] | undefined, clearAll: boolean, password: string) {
  try {
    const session = await reauthenticate(password);
    if (!session.success) return session;
    const result = await purgeChangeHistory({ actorUserId: session.userId, clearAll, eventIds });
    if (result.success) revalidatePath("/historico");
    return result;
  } catch {
    return unexpectedPermanentDeletionFailure();
  }
}
