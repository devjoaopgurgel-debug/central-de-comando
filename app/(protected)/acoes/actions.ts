"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  actionPlanSchema,
  actionTaskSchema,
} from "@/schemas/action-plan.schema";
import {
  createActionPlan,
  createActionPlanTask,
  transitionActionPlanStatus,
  transitionTaskStatus,
  updateActionPlan,
} from "@/services/actions/action-plans.service";

const planData = (form: FormData) => ({
  action_description: form.get("action_description"),
  category: form.get("category"),
  cost: form.get("cost"),
  due_date: form.get("due_date"),
  priority: form.get("priority"),
  problem: form.get("problem"),
  responsible_name: form.get("responsible_name"),
  status: form.get("status"),
  store_id: form.get("store_id"),
  title: form.get("title"),
});
export async function saveActionPlanAction(
  id: string | null,
  _state: { message?: string; fieldErrors?: Record<string, string[]> },
  form: FormData,
) {
  const parsed = actionPlanSchema.safeParse(planData(form));
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  const result = id
    ? await updateActionPlan(id, parsed.data)
    : await createActionPlan(parsed.data);
  if (!result.success) return { message: result.message };
  const actionId = id ?? ("id" in result ? result.id : null);
  if (!actionId) return { message: "Não foi possível salvar a ação." };
  revalidatePath("/acoes");
  revalidatePath("/");
  redirect(`/acoes/${actionId}?notice=saved`);
}
export async function transitionActionPlanAction(
  id: string,
  status: "OPEN" | "IN_PROGRESS" | "COMPLETED" | "CANCELED",
  form: FormData,
) {
  const result = await transitionActionPlanStatus(
    id,
    status,
    String(form.get("result") ?? ""),
  );
  if (!result.success) redirect(`/acoes/${id}?notice=error`);
  revalidatePath(`/acoes/${id}`);
  revalidatePath("/acoes");
  revalidatePath("/");
}
export async function createTaskAction(
  id: string,
  _state: { message?: string; fieldErrors?: Record<string, string[]> },
  form: FormData,
) {
  const parsed = actionTaskSchema.safeParse({
    action_plan_id: id,
    description: form.get("description"),
    due_date: form.get("due_date"),
    responsible_name: form.get("responsible_name"),
    status: form.get("status"),
    title: form.get("title"),
  });
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  const result = await createActionPlanTask(parsed.data);
  if (!result.success) return { message: result.message };
  revalidatePath(`/acoes/${id}`);
  return {};
}
export async function completeTaskAction(actionId: string, taskId: string) {
  await transitionTaskStatus(taskId, "COMPLETED");
  revalidatePath(`/acoes/${actionId}`);
  revalidatePath("/acoes");
}
