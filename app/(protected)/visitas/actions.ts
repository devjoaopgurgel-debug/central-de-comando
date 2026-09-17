"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { fieldVisitSchema, visitNotesSchema } from "@/schemas/field-visit.schema";
import {
  createFieldVisit,
  reopenFieldVisit,
  transitionVisitStatus,
  updateFieldVisit,
  updateVisitNotes,
} from "@/services/visits/field-visits.service";

type FormState = { fieldErrors?: Record<string, string[]>; message?: string };

function dateTimeFrom(form: FormData, timeName: "scheduled_time" | "scheduled_end_time") {
  const date = String(form.get("scheduled_date") ?? "");
  const time = String(form.get(timeName) ?? "");
  return date && time ? `${date}T${time}:00-03:00` : "";
}

function visitFormData(form: FormData) {
  return {
    notes: form.get("notes"),
    objective: form.get("objective"),
    responsible_name: form.get("responsible_name"),
    scheduled_end_at: dateTimeFrom(form, "scheduled_end_time"),
    scheduled_start_at: dateTimeFrom(form, "scheduled_time"),
    status: form.get("status"),
    store_id: form.get("store_id"),
    visit_type_id: form.get("visit_type_id"),
  };
}

function revalidateVisits(id?: string, storeId?: string) {
  revalidatePath("/visitas");
  revalidatePath("/agenda");
  revalidatePath("/");
  if (id) revalidatePath(`/visitas/${id}`);
  if (storeId) revalidatePath(`/unidades/${storeId}`);
}

export async function saveFieldVisitAction(
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = fieldVisitSchema.safeParse(visitFormData(form));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  let visitId: string;
  if (id) {
    const result = await updateFieldVisit(id, parsed.data);
    if (!result.success) return { message: result.message };
    visitId = id;
  } else {
    const result = await createFieldVisit(parsed.data);
    if (!result.success) return { message: result.message };
    visitId = result.id;
  }
  if (!visitId) return { message: "Não foi possível salvar a visita." };
  revalidateVisits(visitId, parsed.data.store_id);
  redirect(`/visitas/${visitId}?notice=saved`);
}

export async function transitionVisitAction(
  id: string,
  storeId: string,
  status: "IN_PROGRESS" | "COMPLETED" | "CANCELED",
) {
  const result = await transitionVisitStatus(id, status);
  revalidateVisits(id, storeId);
  if (!result.success) redirect(`/visitas/${id}?notice=error`);
}

export async function reopenVisitAction(id: string, storeId: string) {
  const result = await reopenFieldVisit(id);
  revalidateVisits(id, storeId);
  if (!result.success) redirect(`/visitas/${id}?notice=error`);
}

export async function saveVisitNotesAction(
  id: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = visitNotesSchema.safeParse({
    findings: form.get("findings"),
    next_steps: form.get("next_steps"),
    notes: form.get("notes"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const result = await updateVisitNotes(id, parsed.data);
  if (!result.success) return { message: result.message };
  revalidateVisits(id);
  return { message: "Registros da visita salvos." };
}
