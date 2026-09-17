import type { Database } from "@/lib/supabase/database.types";

export type ActionPlan = Database["public"]["Tables"]["action_plans"]["Row"];
export type ActionPlanTask =
  Database["public"]["Tables"]["action_plan_tasks"]["Row"];
export type ActionPriority = ActionPlan["priority"];
export type ActionStatus = ActionPlan["status"];
export type TaskStatus = ActionPlanTask["status"];

export const ACTION_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const ACTION_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;
export const TASK_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;
export const ACTION_PRIORITY_LABELS: Record<ActionPriority, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
  URGENT: "Urgente",
};
export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  OPEN: "Aberta",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  CANCELED: "Cancelada",
};
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  CANCELED: "Cancelada",
};

export function isOverdue(
  status: ActionStatus | TaskStatus,
  dueDate: string | null,
  today: string,
) {
  return Boolean(
    dueDate &&
    dueDate < today &&
    status !== "COMPLETED" &&
    status !== "CANCELED",
  );
}

export function completedAtFor(
  status: ActionStatus | TaskStatus,
  now = new Date().toISOString(),
) {
  return status === "COMPLETED" ? now : null;
}

export function taskProgress(tasks: readonly ActionPlanTask[]) {
  return {
    completed: tasks.filter((task) => task.status === "COMPLETED").length,
    total: tasks.length,
  };
}
