import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  canCompleteAudit,
  completedAtForAudit,
  type AuditStatus,
} from "@/modules/audits/domain/audit";
import type { Audit, AuditItem } from "@/modules/audits/domain/audit";

export type AuditWithDetails = Audit & {
  items: AuditItem[];
  store: { code: string; id: string; name: string } | null;
  template: { id: string; name: string } | null;
};

const failure = (
  message = "Não foi possível acessar auditorias agora. Tente novamente.",
) => ({ message, success: false as const });
async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}

export async function listChecklistTemplates(activeOnly = false) {
  const supabase = await client();
  if (!supabase) return failure();
  let query = supabase
    .from("checklist_templates")
    .select("*, checklist_template_items(*)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (activeOnly) query = query.eq("is_active", true);
  const { data, error } = await query;
  return error
    ? failure()
    : {
        success: true as const,
        templates: (data ?? []).map((template) => ({
          ...template,
          items: [...(template.checklist_template_items ?? [])].sort(
            (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
          ),
        })),
      };
}
export async function getChecklistTemplate(id: string) {
  const supabase = await client();
  if (!supabase) return failure();
  const { data, error } = await supabase
    .from("checklist_templates")
    .select("*, checklist_template_items(*)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return failure();
  if (!data) return { kind: "not_found" as const, success: false as const };
  return {
    success: true as const,
    template: {
      ...data,
      items: [...(data.checklist_template_items ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id),
      ),
    },
  };
}
export async function createChecklistTemplate(values: {
  name: string;
  description?: string;
  category?: string;
  items: { title: string; description?: string; is_required: boolean }[];
}) {
  const supabase = await client();
  if (!supabase) return failure();
  const { data, error } = await supabase
    .from("checklist_templates")
    .insert({
      name: values.name,
      description: values.description || null,
      category: values.category || null,
    })
    .select("id")
    .single();
  if (error || !data) return failure();
  if (values.items.length) {
    const { error: itemsError } = await supabase
      .from("checklist_template_items")
      .insert(
        values.items.map((item, sort_order) => ({
          ...item,
          checklist_template_id: data.id,
          description: item.description || null,
          sort_order,
        })),
      );
    if (itemsError)
      return failure("Checklist criado, mas não foi possível salvar os itens.");
  }
  return { id: data.id, success: true as const };
}
export async function updateChecklistStatus(id: string, is_active: boolean) {
  const supabase = await client();
  if (!supabase) return failure();
  const { error } = await supabase
    .from("checklist_templates")
    .update({ is_active })
    .eq("id", id);
  return error ? failure() : { success: true as const };
}
export async function updateChecklistTemplate(
  id: string,
  values: {
    name: string;
    description?: string;
    category?: string;
    items: {
      id?: string;
      title: string;
      description?: string;
      is_required: boolean;
    }[];
  },
) {
  const supabase = await client();
  if (!supabase) return failure();
  const { error } = await supabase
    .from("checklist_templates")
    .update({
      category: values.category || null,
      description: values.description || null,
      name: values.name,
    })
    .eq("id", id);
  if (error) return failure();
  for (const [sort_order, item] of values.items.entries()) {
    if (!item.id) continue;
    const { error: itemError } = await supabase
      .from("checklist_template_items")
      .update({
        description: item.description || null,
        is_required: item.is_required,
        sort_order,
        title: item.title,
      })
      .eq("id", item.id!);
    if (itemError) return failure("Não foi possível atualizar os itens.");
  }
  const newItems = values.items
    .map((item, sort_order) => ({ ...item, sort_order }))
    .filter((item) => !item.id);
  if (newItems.length) {
    const { error: itemsError } = await supabase
      .from("checklist_template_items")
      .insert(
        newItems.map((item) => ({
          checklist_template_id: id,
          description: item.description || null,
          is_required: item.is_required,
          sort_order: item.sort_order,
          title: item.title,
        })),
      );
    if (itemsError) return failure("Não foi possível incluir os novos itens.");
  }
  return { success: true as const };
}

export async function listAudits(
  filters: {
    storeId?: string;
    status?: string;
    checklistId?: string;
    q?: string;
    from?: string;
    to?: string;
  } = {},
) {
  const supabase = await client();
  if (!supabase) return failure();
  let query = supabase
    .from("audits")
    .select(
      "*, stores!inner(id, code, name), checklist_templates!inner(id, name), audit_items(*)",
    )
    .is("deleted_at", null)
    .order("audit_date", { ascending: false });
  if (filters.storeId) query = query.eq("store_id", filters.storeId);
  if (filters.status) query = query.eq("status", filters.status as never);
  if (filters.checklistId)
    query = query.eq("checklist_template_id", filters.checklistId);
  if (filters.from) query = query.gte("audit_date", filters.from);
  if (filters.to) query = query.lte("audit_date", filters.to);
  const { data, error } = await query;
  if (error) return failure();
  const audits: AuditWithDetails[] = (data ?? [])
    .map(({ stores, checklist_templates, audit_items, ...audit }) => ({
      ...audit,
      store: Array.isArray(stores) ? stores[0] : stores,
      template: Array.isArray(checklist_templates)
        ? checklist_templates[0]
        : checklist_templates,
      items: audit_items ?? [],
    }))
    .filter(
      (audit) =>
        !filters.q ||
        `${audit.template_name_snapshot} ${audit.responsible_name} ${audit.store?.name}`
          .toLowerCase()
          .includes(filters.q!.toLowerCase()),
    ) as AuditWithDetails[];
  return { audits, success: true as const };
}
export async function getAudit(id: string) {
  const result = await listAudits();
  if (!result.success) return result;
  const audit = result.audits.find((candidate) => candidate.id === id);
  return audit
    ? { audit, success: true as const }
    : { kind: "not_found" as const, success: false as const };
}
export async function createAudit(values: {
  store_id: string;
  checklist_template_id: string;
  audit_date: string;
  responsible_name: string;
  notes?: string;
}) {
  const supabase = await client();
  if (!supabase) return failure();
  const { data, error } = await supabase.rpc("create_audit_with_snapshot", {
    p_audit_date: values.audit_date,
    p_notes: values.notes || null,
    p_responsible_name: values.responsible_name,
    p_store_id: values.store_id,
    p_template_id: values.checklist_template_id,
  });
  return error || !data
    ? failure("Não foi possível criar a auditoria com seus itens.")
    : { id: data, success: true as const };
}
export async function updateAuditItem(
  id: string,
  values: {
    result: "COMPLIANT" | "NON_COMPLIANT" | "NOT_APPLICABLE" | null;
    notes?: string;
  },
) {
  const supabase = await client();
  if (!supabase) return failure();
  const { data: currentItem, error: currentItemError } = await supabase
    .from("audit_items")
    .select("audit_id, audits!inner(status)")
    .eq("id", id)
    .maybeSingle();
  if (currentItemError || !currentItem)
    return failure("Item de auditoria não encontrado.");
  const audit = Array.isArray(currentItem.audits)
    ? currentItem.audits[0]
    : currentItem.audits;
  if (audit?.status === "COMPLETED" || audit?.status === "CANCELED")
    return failure("Reabra a auditoria antes de alterar os itens.");
  const { error } = await supabase
    .from("audit_items")
    .update({ notes: values.notes || null, result: values.result })
    .eq("id", id);
  return error ? failure() : { success: true as const };
}
export async function transitionAudit(id: string, status: AuditStatus) {
  const supabase = await client();
  if (!supabase) return failure();
  if (status === "COMPLETED") {
    const { data: items, error: itemsError } = await supabase
      .from("audit_items")
      .select("is_required, result")
      .eq("audit_id", id);
    if (itemsError || !items) return failure();
    if (!canCompleteAudit(items as never))
      return failure("Responda todos os itens obrigatórios antes de concluir.");
  }
  const { error } = await supabase
    .from("audits")
    .update({ completed_at: completedAtForAudit(status), status })
    .eq("id", id);
  return error ? failure() : { success: true as const };
}
