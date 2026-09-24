import "server-only";
import { createClient } from "@/lib/supabase/server";
import { normalizeCnpj, type SupplierInput } from "@/schemas/supplier.schema";
import type {
  Supplier,
  SupplierCategory,
} from "@/modules/suppliers/domain/supplier";
const fail = (
  message = "Fornecedores indisponíveis no momento. Tente novamente.",
) => ({ success: false as const, message });
async function client() {
  const s = await createClient();
  const { data, error } = await s.auth.getClaims();
  return error || !data?.claims?.sub ? null : s;
}
export async function listSupplierCategories() {
  const s = await client();
  if (!s) return fail();
  const { data, error } = await s
    .from("supplier_categories")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name");
  return error
    ? fail()
    : { success: true as const, records: (data ?? []) as SupplierCategory[] };
}
export async function createSupplierCategory(name: string) {
  const s = await client();
  if (!s) return fail();
  const { data: deleted } = await s.from("supplier_categories").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return fail("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await s.from("supplier_categories").insert({ name });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await s.from("supplier_categories").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return fail("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error
    ? fail("Não foi possível salvar a categoria.")
    : { success: true as const };
}
export async function updateSupplierCategory(
  id: string,
  values: { name?: string; is_active?: boolean },
) {
  const s = await client();
  if (!s) return fail();
  const { error } = await s
    .from("supplier_categories")
    .update(values)
    .eq("id", id);
  return error
    ? fail("Não foi possível atualizar a categoria.")
    : { success: true as const };
}
export async function listSuppliers(
  filters: {
    q?: string;
    categoryId?: string;
    state?: string;
    status?: "active" | "inactive" | "all";
  } = {},
) {
  const s = await client();
  if (!s) return fail();
  let q = s
    .from("suppliers")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name");
  if (filters.categoryId) q = q.eq("supplier_category_id", filters.categoryId);
  if (filters.state) q = q.eq("state", filters.state);
  if (filters.status === "active") q = q.eq("is_active", true);
  if (filters.status === "inactive") q = q.eq("is_active", false);
  const { data, error } = await q;
  if (error) return fail();
  const needle = filters.q?.toLowerCase();
  const items = ((data ?? []) as Supplier[]).filter(
    (x) =>
      !needle ||
      `${x.name} ${x.legal_name ?? ""} ${x.cnpj ?? ""} ${x.contact_name ?? ""} ${x.phone ?? ""} ${x.email ?? ""}`
        .toLowerCase()
        .includes(needle),
  );
  return { success: true as const, items };
}
export async function getSupplier(id: string) {
  const s = await client();
  if (!s) return fail();
  const [{ data, error }, { data: maintenance }] = await Promise.all([
    s.from("suppliers").select("*").eq("id", id).is("deleted_at", null).maybeSingle(),
    s
      .from("maintenance_requests")
      .select("id,title,status,opened_at,store_id,stores!inner(code,name)")
      .eq("supplier_id", id)
      .order("opened_at", { ascending: false })
      .limit(5),
  ]);
  if (error) return fail();
  return data
    ? {
        success: true as const,
        item: data as Supplier,
        maintenance: maintenance ?? [],
      }
    : { success: false as const, kind: "not_found" as const };
}
export async function saveSupplier(values: SupplierInput, id?: string) {
  const s = await client();
  if (!s) return fail();
  let category: null | { id: string; name: string } = null;
  if (values.supplier_category_id) {
    const { data } = await s
      .from("supplier_categories")
      .select("id,name")
      .eq("id", values.supplier_category_id)
      .maybeSingle();
    category = data;
    if (!category) return fail("Selecione uma categoria válida.");
  }
  const record = {
    ...values,
    cnpj: values.cnpj ? normalizeCnpj(values.cnpj) : null,
    supplier_category_id: category?.id ?? null,
    supplier_category_name_snapshot: category?.name ?? null,
  };
  const result = id
    ? await s
        .from("suppliers")
        .update(record)
        .eq("id", id)
        .select("id")
        .maybeSingle()
    : await s.from("suppliers").insert(record).select("id").maybeSingle();
  return result.error || !result.data
    ? fail("Não foi possível salvar o fornecedor.")
    : { success: true as const, id: result.data.id };
}
export async function setSupplierActive(id: string, is_active: boolean) {
  const s = await client();
  if (!s) return fail();
  const { error } = await s
    .from("suppliers")
    .update({ is_active })
    .eq("id", id);
  return error
    ? fail("Não foi possível atualizar o fornecedor.")
    : { success: true as const };
}
