"use server";

import { revalidatePath } from "next/cache";
import { historyDeleteDestination, type HistoryEntityType } from "@/modules/history/domain/history";
import { softDeleteRecord } from "@/services/history/change-history.service";

export type SoftDeleteRecordState = {
  destination?: string;
  message?: string;
};

export async function softDeleteRecordAction(entityType: HistoryEntityType, id: string, _state: SoftDeleteRecordState): Promise<SoftDeleteRecordState> {
  void _state;
  const result = await softDeleteRecord(entityType, id);
  if (result.success) {
    for (const path of ["/", "/historico", "/unidades", "/acoes", "/auditorias", "/visitas", "/agenda", "/manutencoes", "/documentos", "/fornecedores", "/checklists", "/cadastros"]) revalidatePath(path);
    return { destination: historyDeleteDestination(entityType) };
  }
  return { message: result.message };
}
