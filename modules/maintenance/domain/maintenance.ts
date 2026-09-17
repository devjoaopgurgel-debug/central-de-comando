import type { Database } from "@/lib/supabase/database.types";
export type MaintenanceRequest = Database["public"]["Tables"]["maintenance_requests"]["Row"];
export type MaintenanceType = Database["public"]["Tables"]["maintenance_types"]["Row"];
export type MaintenanceStatus = MaintenanceRequest["status"];
export type MaintenancePriority = MaintenanceRequest["priority"];
export const MAINTENANCE_STATUSES = ["OPEN", "IN_PROGRESS", "WAITING", "COMPLETED", "CANCELED"] as const;
export const MAINTENANCE_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const MAINTENANCE_STATUS_LABELS: Record<MaintenanceStatus, string> = { OPEN: "Aberta", IN_PROGRESS: "Em andamento", WAITING: "Aguardando", COMPLETED: "Concluída", CANCELED: "Cancelada" };
export const MAINTENANCE_PRIORITY_LABELS: Record<MaintenancePriority, string> = { LOW: "Baixa", MEDIUM: "Média", HIGH: "Alta", URGENT: "Urgente" };
export function maintenanceIsOverdue(item: Pick<MaintenanceRequest, "due_date" | "status">, today: string | number = new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" })) { const referenceDate = typeof today === "string" ? today : new Date().toLocaleDateString("en-CA", { timeZone: "America/Fortaleza" }); return Boolean(item.due_date && item.due_date < referenceDate && ["OPEN", "IN_PROGRESS", "WAITING"].includes(item.status)); }
