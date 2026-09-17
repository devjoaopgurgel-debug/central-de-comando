"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  maintenanceResolutionSchema,
  maintenanceSchema,
} from "@/schemas/maintenance.schema";
import {
  createMaintenance,
  transitionMaintenance,
  updateMaintenance,
} from "@/services/maintenance/maintenance.service";
type State = { fieldErrors?: Record<string, string[]>; message?: string };
const data = (form: FormData) => ({
  store_id: form.get("store_id"),
  maintenance_type_id: form.get("maintenance_type_id"),
  title: form.get("title"),
  description: form.get("description"),
  priority: form.get("priority"),
  responsible_name: form.get("responsible_name"),
  supplier_id: form.get("supplier_id"),
  supplier_name: form.get("supplier_name"),
  due_date: form.get("due_date"),
  estimated_cost: form.get("estimated_cost"),
});
const refresh = (id?: string, store?: string) => {
  revalidatePath("/manutencoes");
  revalidatePath("/");
  if (id) revalidatePath(`/manutencoes/${id}`);
  if (store) revalidatePath(`/unidades/${store}`);
};
export async function saveMaintenanceAction(
  id: string | null,
  _state: State,
  form: FormData,
): Promise<State> {
  const parsed = maintenanceSchema.safeParse(data(form));
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (id) {
    const result = await updateMaintenance(id, parsed.data);
    if (!result.success) return { message: result.message };
    refresh(id, parsed.data.store_id);
    redirect(`/manutencoes/${id}?notice=saved`);
  }
  const result = await createMaintenance(parsed.data);
  if (!result.success) return { message: result.message };
  refresh(result.id, parsed.data.store_id);
  redirect(`/manutencoes/${result.id}?notice=saved`);
}
export async function transitionMaintenanceAction(
  id: string,
  storeId: string,
  status: "IN_PROGRESS" | "WAITING" | "COMPLETED" | "CANCELED",
  form: FormData,
) {
  const parsed =
    status === "COMPLETED"
      ? maintenanceResolutionSchema.safeParse({
          resolution: form.get("resolution"),
          final_cost: form.get("final_cost"),
        })
      : { success: true as const, data: { final_cost: null, resolution: "" } };
  if (!parsed.success) redirect(`/manutencoes/${id}?notice=resolution`);
  const result = await transitionMaintenance(
    id,
    status,
    parsed.data.resolution,
    parsed.data.final_cost,
  );
  refresh(id, storeId);
  if (!result.success) redirect(`/manutencoes/${id}?notice=error`);
}
