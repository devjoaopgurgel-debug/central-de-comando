import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  MaintenanceRequest,
  MaintenanceStatus,
  MaintenanceType,
} from "@/modules/maintenance/domain/maintenance";
import { maintenanceIsOverdue } from "@/modules/maintenance/domain/maintenance";
import type { MaintenanceInput } from "@/schemas/maintenance.schema";
type Failure = { message: string; success: false };
type Store = { id: string; code: string; name: string };
type Update = {
  created_at: string;
  from_status: MaintenanceStatus | null;
  id: string;
  note: string | null;
  to_status: MaintenanceStatus | null;
  update_type: string;
};
export type MaintenanceWithStore = MaintenanceRequest & {
  store: Store;
  updates: Update[];
};
const fail = (
  message = "Manutenção indisponível no momento. Tente novamente.",
): Failure => ({ message, success: false });
async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}
const map = (row: Record<string, unknown>) => {
  const { stores, maintenance_updates, ...item } = row as MaintenanceRequest & {
    stores: Store | Store[];
    maintenance_updates?: Update[];
  };
  const store = Array.isArray(stores) ? stores[0] : stores;
  return store ? { ...item, store, updates: maintenance_updates ?? [] } : null;
};
export async function listMaintenanceTypes() {
  const supabase = await client();
  if (!supabase) return fail("Tipos de manutenção indisponíveis.");
  const { data, error } = await supabase
    .from("maintenance_types")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name");
  return error
    ? fail("Tipos de manutenção indisponíveis.")
    : { records: data as MaintenanceType[], success: true as const };
}
export async function createMaintenanceType(name: string) {
  const supabase = await client();
  if (!supabase) return fail();
  const { data: deleted } = await supabase.from("maintenance_types").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return fail("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await supabase.from("maintenance_types").insert({ name });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await supabase.from("maintenance_types").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return fail("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error
    ? fail("Não foi possível salvar este tipo.")
    : { success: true as const };
}
export async function updateMaintenanceType(
  id: string,
  values: { is_active?: boolean; name?: string },
) {
  const supabase = await client();
  if (!supabase) return fail();
  const { error } = await supabase
    .from("maintenance_types")
    .update(values)
    .eq("id", id);
  return error
    ? fail("Não foi possível atualizar este tipo.")
    : { success: true as const };
}
export async function listMaintenance(
  filters: {
    due?: "overdue";
    priority?: string;
    q?: string;
    status?: string;
    storeId?: string;
    typeId?: string;
  } = {},
) {
  const supabase = await client();
  if (!supabase) return fail();
  let query = supabase
    .from("maintenance_requests")
    .select("*, stores!inner(id, code, name), maintenance_updates(*)")
    .is("deleted_at", null)
    .order("opened_at", { ascending: false });
  if (filters.storeId) query = query.eq("store_id", filters.storeId);
  if (filters.typeId) query = query.eq("maintenance_type_id", filters.typeId);
  if (filters.priority) query = query.eq("priority", filters.priority as never);
  if (filters.status) query = query.eq("status", filters.status as never);
  const { data, error } = await query;
  if (error) return fail();
  const items = (data ?? [])
    .map((row) => map(row as Record<string, unknown>))
    .filter((item): item is MaintenanceWithStore => Boolean(item))
    .filter(
      (item) =>
        !filters.q ||
        `${item.title} ${item.description} ${item.store.code} ${item.store.name} ${item.responsible_name ?? ""}`
          .toLowerCase()
          .includes(filters.q.toLowerCase()),
    )
    .filter((item) => filters.due !== "overdue" || maintenanceIsOverdue(item));
  const rank = (item: MaintenanceWithStore) =>
    maintenanceIsOverdue(item) && item.priority === "URGENT"
      ? 0
      : maintenanceIsOverdue(item)
        ? 1
        : item.priority === "URGENT" && item.status === "OPEN"
          ? 2
          : ["OPEN", "IN_PROGRESS", "WAITING"].includes(item.status)
            ? 3
            : item.status === "COMPLETED"
              ? 4
              : 5;
  items.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      new Date(b.opened_at).getTime() - new Date(a.opened_at).getTime(),
  );
  return { items, success: true as const };
}
export async function getMaintenance(id: string) {
  const supabase = await client();
  if (!supabase) return fail();
  const { data, error } = await supabase
    .from("maintenance_requests")
    .select("*, stores!inner(id, code, name), maintenance_updates(*)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return fail();
  if (!data) return { kind: "not_found" as const, success: false as const };
  const item = map(data as Record<string, unknown>);
  return item ? { item, success: true as const } : fail();
}
async function history(
  supabase: Awaited<ReturnType<typeof client>>,
  id: string,
  update_type: string,
  from_status?: MaintenanceStatus | null,
  to_status?: MaintenanceStatus | null,
  note?: string | null,
) {
  if (supabase)
    await supabase.from("maintenance_updates").insert({
      maintenance_request_id: id,
      update_type,
      from_status: from_status ?? null,
      to_status: to_status ?? null,
      note: note ?? null,
    });
}
export async function createMaintenance(values: MaintenanceInput) {
  const supabase = await client();
  if (!supabase) return fail();
  const { data: type } = await supabase
    .from("maintenance_types")
    .select("id,name")
    .eq("id", values.maintenance_type_id)
    .eq("is_active", true)
    .maybeSingle();
  if (!type) return fail("Selecione um tipo de manutenção ativo.");
  let supplierName = values.supplier_name ?? null;
  if (values.supplier_id) {
    const { data: supplier } = await supabase
      .from("suppliers")
      .select("name,is_active")
      .eq("id", values.supplier_id)
      .maybeSingle();
    if (!supplier || !supplier.is_active)
      return fail("Selecione um fornecedor ativo.");
    supplierName = supplier.name;
  }
  const { data, error } = await supabase
    .from("maintenance_requests")
    .insert({
      ...values,
      due_date: values.due_date ?? null,
      estimated_cost: values.estimated_cost ?? null,
      responsible_name: values.responsible_name ?? null,
      supplier_name: supplierName,
      maintenance_type_name_snapshot: type.name,
    })
    .select("id")
    .single();
  if (error || !data) return fail("Não foi possível registrar a ocorrência.");
  await history(
    supabase,
    data.id,
    "CREATED",
    null,
    "OPEN",
    "Ocorrência criada",
  );
  return { id: data.id, success: true as const };
}
export async function updateMaintenance(id: string, values: MaintenanceInput) {
  const current = await getMaintenance(id);
  if (!current.success)
    return "kind" in current ? fail("Ocorrência não encontrada.") : current;
  const supabase = await client();
  if (!supabase) return fail();
  const { data: type } = await supabase
    .from("maintenance_types")
    .select("id,name,is_active")
    .eq("id", values.maintenance_type_id)
    .maybeSingle();
  if (
    !type ||
    (!type.is_active && type.id !== current.item.maintenance_type_id)
  )
    return fail("Selecione um tipo de manutenção ativo.");
  let supplierName = values.supplier_name ?? null;
  if (values.supplier_id) {
    const { data: supplier } = await supabase
      .from("suppliers")
      .select("name,is_active")
      .eq("id", values.supplier_id)
      .maybeSingle();
    if (
      !supplier ||
      (!supplier.is_active && values.supplier_id !== current.item.supplier_id)
    )
      return fail("Selecione um fornecedor ativo.");
    supplierName = supplier.name;
  }
  const fields = {
    ...values,
    due_date: values.due_date ?? null,
    estimated_cost: values.estimated_cost ?? null,
    responsible_name: values.responsible_name ?? null,
    supplier_name: supplierName,
    maintenance_type_name_snapshot:
      type.id === current.item.maintenance_type_id
        ? current.item.maintenance_type_name_snapshot
        : type.name,
  };
  const { error } = await supabase
    .from("maintenance_requests")
    .update(fields)
    .eq("id", id);
  if (error) return fail("Não foi possível atualizar a ocorrência.");
  if (current.item.due_date !== fields.due_date)
    await history(
      supabase,
      id,
      "DUE_DATE_CHANGED",
      null,
      null,
      fields.due_date
        ? `Prazo definido para ${fields.due_date}`
        : "Prazo removido",
    );
  if (current.item.responsible_name !== fields.responsible_name)
    await history(
      supabase,
      id,
      "RESPONSIBLE_CHANGED",
      null,
      null,
      fields.responsible_name
        ? `Responsável: ${fields.responsible_name}`
        : "Responsável removido",
    );
  return { success: true as const };
}
export async function transitionMaintenance(
  id: string,
  next: MaintenanceStatus,
  resolution?: string,
  finalCost?: number | null,
) {
  const current = await getMaintenance(id);
  if (!current.success)
    return "kind" in current ? fail("Ocorrência não encontrada.") : current;
  const allowed =
    (current.item.status === "OPEN" &&
      ["IN_PROGRESS", "CANCELED"].includes(next)) ||
    (current.item.status === "IN_PROGRESS" &&
      ["WAITING", "COMPLETED", "CANCELED"].includes(next)) ||
    (current.item.status === "WAITING" &&
      ["IN_PROGRESS", "COMPLETED", "CANCELED"].includes(next)) ||
    (["COMPLETED", "CANCELED"].includes(current.item.status) &&
      next === "IN_PROGRESS");
  if (!allowed) return fail("Esta mudança de status não é permitida.");
  if (next === "COMPLETED" && !resolution?.trim())
    return fail("Informe a resolução antes de concluir.");
  const supabase = await client();
  if (!supabase) return fail();
  const values = {
    status: next,
    completed_at: next === "COMPLETED" ? new Date().toISOString() : null,
    resolution:
      next === "COMPLETED" ? resolution!.trim() : current.item.resolution,
    final_cost:
      next === "COMPLETED" ? (finalCost ?? null) : current.item.final_cost,
  };
  const { error } = await supabase
    .from("maintenance_requests")
    .update(values)
    .eq("id", id);
  if (error) return fail("Não foi possível atualizar o status.");
  await history(
    supabase,
    id,
    next === "COMPLETED" ? "COMPLETED" : "STATUS_CHANGED",
    current.item.status,
    next,
    next === "WAITING"
      ? "Aguardando fornecedor, peça, orçamento ou aprovação"
      : null,
  );
  if (next === "COMPLETED" && current.item.final_cost !== finalCost)
    await history(
      supabase,
      id,
      "FINAL_COST_CHANGED",
      null,
      null,
      finalCost === null
        ? "Custo final não informado"
        : `Custo final registrado`,
    );
  return { success: true as const };
}
