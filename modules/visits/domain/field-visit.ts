import type { Database } from "@/lib/supabase/database.types";

export type FieldVisit = Database["public"]["Tables"]["field_visits"]["Row"];
export type VisitType = Database["public"]["Tables"]["visit_types"]["Row"];
export type VisitStatus = FieldVisit["status"];

export const VISIT_STATUSES = [
  "SCHEDULED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  SCHEDULED: "Agendada",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluída",
  CANCELED: "Cancelada",
};

export function visitIsOverdue(visit: Pick<FieldVisit, "scheduled_start_at" | "status">, now = new Date()) {
  return visit.status === "SCHEDULED" && new Date(visit.scheduled_start_at) < now;
}

export function visitDateInFortaleza(value: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Fortaleza",
    year: "numeric",
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function visitIsToday(visit: Pick<FieldVisit, "scheduled_start_at">, today: string) {
  return visitDateInFortaleza(visit.scheduled_start_at) === today;
}

export function visitStatusTone(status: VisitStatus): "attention" | "healthy" | "information" | "neutral" {
  if (status === "COMPLETED") return "healthy";
  if (status === "IN_PROGRESS") return "information";
  if (status === "CANCELED") return "neutral";
  return "attention";
}
