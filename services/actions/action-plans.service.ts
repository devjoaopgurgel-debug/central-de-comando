import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  completedAtFor,
  type ActionPlan,
  type ActionPlanTask,
} from "@/modules/actions/domain/action-plan";
import type {
  ActionPlanInput,
  ActionTaskInput,
} from "@/schemas/action-plan.schema";

type Failure = { message: string; success: false };
export type PlanWithStore = ActionPlan & {
  store: { code: string; id: string; name: string };
  tasks: ActionPlanTask[];
};
export type ActionPlanListResult =
  { plans: PlanWithStore[]; success: true } | Failure;
export type ActionPlanDetailResult =
  | { plan: PlanWithStore; success: true }
  | Failure
  | { kind: "not_found"; success: false };

async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}
function message(): Failure {
  return {
    message: "Não foi possível acessar as ações agora. Tente novamente.",
    success: false,
  };
}

export async function listActionPlans(filters: {
  due?: "current" | "overdue";
  priority?: string;
  q?: string;
  status?: string;
  storeId?: string;
  today: string;
}): Promise<ActionPlanListResult> {
  const supabase = await client();
  if (!supabase) return message();
  let query = supabase
    .from("action_plans")
    .select("*, stores!inner(id, code, name), action_plan_tasks(*)")
    .is("deleted_at", null)
    .order("due_date");
  if (filters.storeId) query = query.eq("store_id", filters.storeId);
  if (filters.status) query = query.eq("status", filters.status as never);
  if (filters.priority) query = query.eq("priority", filters.priority as never);
  const { data, error } = await query;
  if (error) return message();
  const plans = (data ?? [])
    .map(({ action_plan_tasks, stores, ...plan }) => ({
      ...plan,
      store: Array.isArray(stores) ? stores[0] : stores,
      tasks: action_plan_tasks ?? [],
    }))
    .filter((row) => Boolean(row.store)) as PlanWithStore[];
  return {
    plans: plans.filter((plan) => {
      const searchable =
        `${plan.title} ${plan.problem} ${plan.responsible_name}`.toLowerCase();
      const overdue =
        plan.due_date < filters.today &&
        plan.status !== "COMPLETED" &&
        plan.status !== "CANCELED";
      return (
        (!filters.q || searchable.includes(filters.q.toLowerCase())) &&
        (filters.due !== "overdue" || overdue) &&
        (filters.due !== "current" || !overdue)
      );
    }),
    success: true,
  };
}

export async function getActionPlan(
  id: string,
): Promise<ActionPlanDetailResult> {
  const supabase = await client();
  if (!supabase) return message();
  const { data, error } = await supabase
    .from("action_plans")
    .select("*, stores!inner(id, code, name), action_plan_tasks(*)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return message();
  if (!data) return { kind: "not_found", success: false };
  const store = Array.isArray(data.stores) ? data.stores[0] : data.stores;
  return store
    ? {
        plan: { ...data, store, tasks: data.action_plan_tasks ?? [] },
        success: true,
      }
    : message();
}

export async function createActionPlan(values: ActionPlanInput) {
  const supabase = await client();
  if (!supabase) return message();
  const { data, error } = await supabase
    .from("action_plans")
    .insert({
      ...values,
      category: values.category ?? null,
      completed_at: null,
      cost: values.cost ?? null,
      origin: "MANUAL",
      status: "OPEN",
    })
    .select("id")
    .single();
  return error || !data ? message() : { id: data.id, success: true as const };
}
export async function updateActionPlan(id: string, values: ActionPlanInput) {
  const supabase = await client();
  if (!supabase) return message();
  const { status, ...editable } = values;
  void status;
  const { error } = await supabase
    .from("action_plans")
    .update({
      ...editable,
      category: values.category ?? null,
      cost: values.cost ?? null,
    })
    .eq("id", id);
  return error ? message() : { success: true as const };
}
export async function transitionActionPlanStatus(
  id: string,
  status: ActionPlan["status"],
  result?: string,
) {
  const supabase = await client();
  if (!supabase) return message();
  const { error } = await supabase
    .from("action_plans")
    .update({
      completed_at: completedAtFor(status),
      result: result?.trim() || null,
      status,
    })
    .eq("id", id);
  return error ? message() : { success: true as const };
}
export async function createActionPlanTask(values: ActionTaskInput) {
  const supabase = await client();
  if (!supabase) return message();
  const { error } = await supabase.from("action_plan_tasks").insert({
    ...values,
    completed_at: completedAtFor(values.status),
    description: values.description ?? null,
    due_date: values.due_date ?? null,
    responsible_name: values.responsible_name ?? null,
  });
  return error ? message() : { success: true as const };
}
export async function updateActionPlanTask(
  id: string,
  values: ActionTaskInput,
) {
  const supabase = await client();
  if (!supabase) return message();
  const { error } = await supabase
    .from("action_plan_tasks")
    .update({
      ...values,
      completed_at: completedAtFor(values.status),
      description: values.description ?? null,
      due_date: values.due_date ?? null,
      responsible_name: values.responsible_name ?? null,
    })
    .eq("id", id);
  return error ? message() : { success: true as const };
}
export async function transitionTaskStatus(
  id: string,
  status: ActionPlanTask["status"],
) {
  const supabase = await client();
  if (!supabase) return message();
  const { error } = await supabase
    .from("action_plan_tasks")
    .update({ completed_at: completedAtFor(status), status })
    .eq("id", id);
  return error ? message() : { success: true as const };
}
