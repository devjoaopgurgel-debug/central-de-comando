"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createAudit,
  transitionAudit,
  updateAuditItem,
} from "@/services/audits/audits.service";
export async function createAuditAction(formData: FormData) {
  const result = await createAudit({
    audit_date: String(formData.get("audit_date")),
    checklist_template_id: String(formData.get("checklist_template_id")),
    notes: String(formData.get("notes") ?? ""),
    responsible_name: String(formData.get("responsible_name")),
    store_id: String(formData.get("store_id")),
  });
  if (!result.success) return;
  revalidatePath("/auditorias");
  redirect(`/auditorias/${result.id}`);
}
export async function updateAuditItemAction(
  auditId: string,
  id: string,
  formData: FormData,
) {
  const rawResult = String(formData.get("result") || "");
  const result =
    rawResult === "COMPLIANT" ||
    rawResult === "NON_COMPLIANT" ||
    rawResult === "NOT_APPLICABLE"
      ? rawResult
      : null;
  if (rawResult && !result) return;
  const response = await updateAuditItem(id, {
    notes: String(formData.get("notes") ?? ""),
    result,
  });
  if (!response.success)
    redirect(
      `/auditorias/${auditId}?erro=${encodeURIComponent(response.message)}`,
    );
  revalidatePath("/auditorias");
  revalidatePath(`/auditorias/${auditId}`);
  redirect(`/auditorias/${auditId}?aviso=item-salvo`);
}
export async function transitionAuditAction(
  id: string,
  status: "DRAFT" | "IN_PROGRESS" | "COMPLETED" | "CANCELED",
) {
  const response = await transitionAudit(id, status);
  if (!response.success)
    redirect(`/auditorias/${id}?erro=${encodeURIComponent(response.message)}`);
  revalidatePath("/auditorias");
  revalidatePath(`/auditorias/${id}`);
  redirect(`/auditorias/${id}?aviso=status-atualizado`);
}
