"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createDocument,
  setDocumentArchived,
  updateDocument,
} from "@/services/documents/documents.service";
const state = (message: string, success = false) => ({ message, success });
export async function createDocumentAction(
  _: ReturnType<typeof state>,
  formData: FormData,
) {
  const result = await createDocument(formData);
  if (!result.success) return state(result.message);
  revalidatePath("/documentos");
  redirect(`/documentos/${result.id}`);
}
export async function updateDocumentAction(
  id: string,
  _: ReturnType<typeof state>,
  formData: FormData,
) {
  const result = await updateDocument(id, formData);
  if (!result.success) return state(result.message);
  revalidatePath("/documentos");
  revalidatePath(`/documentos/${id}`);
  return state("Informações atualizadas.", true);
}
export async function setDocumentArchivedAction(id: string, archive: boolean) {
  const result = await setDocumentArchived(id, archive);
  if (result.success) {
    revalidatePath("/documentos");
    revalidatePath(`/documentos/${id}`);
  }
}
