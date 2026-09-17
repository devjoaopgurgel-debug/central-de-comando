import type { Database } from "@/lib/supabase/database.types";

export type Audit = Database["public"]["Tables"]["audits"]["Row"];
export type AuditItem = Database["public"]["Tables"]["audit_items"]["Row"];
export type AuditStatus = Audit["status"];
export type AuditItemResult = NonNullable<AuditItem["result"]>;

export const AUDIT_STATUSES = [
  "DRAFT",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;
export const AUDIT_STATUS_LABELS: Record<AuditStatus, string> = {
  CANCELED: "Cancelada",
  COMPLETED: "Concluída",
  DRAFT: "Rascunho",
  IN_PROGRESS: "Em andamento",
};
export const AUDIT_RESULT_LABELS: Record<AuditItemResult, string> = {
  COMPLIANT: "Conforme",
  NON_COMPLIANT: "Não conforme",
  NOT_APPLICABLE: "Não se aplica",
};

export function auditProgress(items: readonly AuditItem[]) {
  const answered = items.filter((item) => item.result !== null).length;
  return {
    answered,
    percent: items.length ? Math.round((answered / items.length) * 100) : 0,
    total: items.length,
  };
}

export function auditComplianceIndex(items: readonly AuditItem[]) {
  const applicable = items.filter(
    (item) => item.result === "COMPLIANT" || item.result === "NON_COMPLIANT",
  );
  if (!applicable.length) return null;
  return (
    applicable.filter((item) => item.result === "COMPLIANT").length /
    applicable.length
  );
}

export function auditNonComplianceCount(items: readonly AuditItem[]) {
  return items.filter((item) => item.result === "NON_COMPLIANT").length;
}

export function canCompleteAudit(items: readonly AuditItem[]) {
  return items.every((item) => !item.is_required || item.result !== null);
}

export function completedAtForAudit(
  status: AuditStatus,
  now = new Date().toISOString(),
) {
  return status === "COMPLETED" ? now : null;
}
