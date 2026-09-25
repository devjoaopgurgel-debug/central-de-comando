import type { Json } from "@/lib/supabase/database.types";

export const HISTORY_ENTITY_LABELS = {
  action_category: "Categoria de ação", action_plan: "Ação", action_plan_task: "Tarefa", audit: "Auditoria",
  checklist_category: "Categoria de checklist", checklist_template: "Checklist", checklist_template_item: "Item de checklist",
  document: "Documento", document_category: "Categoria de documento", field_visit: "Visita", maintenance_request: "Manutenção",
  data_import: "Importação",
  maintenance_type: "Tipo de manutenção", responsible: "Responsável", store: "Unidade", supplier: "Fornecedor",
  store_property_type: "Tipo de propriedade", store_unit_type: "Tipo de unidade",
  supplier_category: "Categoria de fornecedor", visit_type: "Tipo de visita",
} as const;

export type HistoryEntityType = keyof typeof HISTORY_ENTITY_LABELS;

export const HISTORY_DELETE_DESTINATIONS: Record<HistoryEntityType, string> = {
  action_category: "/cadastros", action_plan: "/acoes", action_plan_task: "/acoes",
  audit: "/auditorias", checklist_category: "/cadastros", checklist_template: "/checklists",
  checklist_template_item: "/checklists", document: "/documentos", document_category: "/cadastros",
  data_import: "/importacoes",
  field_visit: "/visitas", maintenance_request: "/manutencoes", maintenance_type: "/cadastros",
  responsible: "/cadastros", store: "/unidades", store_property_type: "/cadastros",
  store_unit_type: "/cadastros", supplier: "/fornecedores",
  supplier_category: "/cadastros", visit_type: "/cadastros",
};

export function historyDeleteDestination(entityType: HistoryEntityType) {
  return HISTORY_DELETE_DESTINATIONS[entityType];
}

export type ChangeHistoryRecord = {
  action: "CREATED" | "UPDATED" | "STATUS_CHANGED" | "DELETED" | "RESTORED" | "VERSION_RESTORED";
  after_data: Json | null; before_data: Json | null; entity_id: string; entity_type: HistoryEntityType; id: string; occurred_at: string;
};

export function historyRecordLabel(record: ChangeHistoryRecord) {
  const source = record.after_data ?? record.before_data;
  if (source && typeof source === "object" && !Array.isArray(source)) {
    const title = source.title ?? source.name ?? source.code;
    if (typeof title === "string" && title.trim()) return title;
  }
  return HISTORY_ENTITY_LABELS[record.entity_type];
}
