"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createChecklistTemplate,
  updateChecklistTemplate,
  updateChecklistStatus,
} from "@/services/audits/audits.service";
export async function createChecklistAction(formData: FormData) {
  const raw = String(formData.get("items") ?? "[]");
  let items: { title: string; description?: string; is_required: boolean }[] =
    [];
  try {
    items = JSON.parse(raw);
  } catch {
    return;
  }
  const name = String(formData.get("name") ?? "").trim();
  if (!name || !items.length || items.some((item) => !item.title.trim()))
    return;
  const result = await createChecklistTemplate({
    category: String(formData.get("category") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    items,
    name,
  });
  if (!result.success) return;
  revalidatePath("/checklists");
  redirect(`/checklists/${result.id}`);
}
export async function toggleChecklistAction(id: string, active: boolean) {
  await updateChecklistStatus(id, active);
  revalidatePath("/checklists");
  revalidatePath(`/checklists/${id}`);
}
export async function updateChecklistAction(id: string, formData: FormData) {
  const raw = String(formData.get("items") ?? "[]");
  let items: {
    id?: string;
    title: string;
    description?: string;
    is_required: boolean;
  }[] = [];
  try {
    items = JSON.parse(raw);
  } catch {
    return;
  }
  const name = String(formData.get("name") ?? "").trim();
  if (!name || !items.length || items.some((item) => !item.title.trim()))
    return;
  const result = await updateChecklistTemplate(id, {
    category: String(formData.get("category") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    items,
    name,
  });
  if (!result.success) return;
  revalidatePath("/checklists");
  revalidatePath(`/checklists/${id}`);
  redirect(`/checklists/${id}`);
}
