import "server-only";

import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type Category = Database["public"]["Tables"]["action_categories"]["Row"];
export type Responsible =
  Database["public"]["Tables"]["responsibles"]["Row"];
export type StoreClassification =
  Database["public"]["Tables"]["store_unit_types"]["Row"];
export type StoreClassificationKind = "property" | "unit";

const storeClassificationTable = (type: StoreClassificationKind) =>
  type === "unit" ? "store_unit_types" : "store_property_types";

const unavailable = (message = "Cadastros Gerais está indisponível no momento.") => ({
  message,
  success: false as const,
});

async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}

async function listCategories(table: "action_categories" | "checklist_categories") {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name", { ascending: true });
  return error
    ? unavailable()
    : { records: (data ?? []) as Category[], success: true as const };
}

export const listActionCategories = () => listCategories("action_categories");
export const listChecklistCategories = () =>
  listCategories("checklist_categories");

async function listStoreClassifications(
  type: StoreClassificationKind,
  onlyActive: boolean,
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  let query = supabase
    .from(storeClassificationTable(type))
    .select("*")
    .is("deleted_at", null);
  if (onlyActive) query = query.eq("is_active", true);
  const { data, error } = await query
    .order("is_active", { ascending: false })
    .order("name", { ascending: true });
  return error
    ? unavailable()
    : {
        records: (data ?? []) as StoreClassification[],
        success: true as const,
      };
}

export const listStoreUnitTypes = () =>
  listStoreClassifications("unit", false);
export const listStorePropertyTypes = () =>
  listStoreClassifications("property", false);
export const listActiveStoreUnitTypes = () =>
  listStoreClassifications("unit", true);
export const listActiveStorePropertyTypes = () =>
  listStoreClassifications("property", true);

export async function createStoreClassification(
  type: StoreClassificationKind,
  name: string,
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase
    .from(storeClassificationTable(type))
    .insert({ name });
  return error
    ? unavailable(
        error.code === "23505"
          ? "Já existe um tipo ativo com este nome."
          : "Não foi possível salvar este tipo.",
      )
    : { success: true as const };
}

export async function updateStoreClassification(
  type: StoreClassificationKind,
  id: string,
  values: { is_active?: boolean; name?: string },
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase
    .from(storeClassificationTable(type))
    .update(values)
    .eq("id", id);
  return error
    ? unavailable(
        error.code === "23505"
          ? "Já existe um tipo ativo com este nome."
          : "Não foi possível atualizar este tipo.",
      )
    : { success: true as const };
}

export async function isActiveStoreClassification(
  type: StoreClassificationKind,
  name: string,
) {
  const supabase = await client();
  if (!supabase) return false;
  const { data, error } = await supabase
    .from(storeClassificationTable(type))
    .select("id")
    .eq("name", name)
    .eq("is_active", true)
    .is("deleted_at", null)
    .maybeSingle();
  return !error && Boolean(data);
}

export function withCurrentStoreClassification(
  records: StoreClassification[],
  currentName: string,
) {
  if (records.some((record) => record.name === currentName)) return records;
  return [
    {
      created_at: "",
      deleted_at: null,
      id: `current:${currentName}`,
      is_active: false,
      name: currentName,
      updated_at: "",
    },
    ...records,
  ];
}

export async function listResponsibles() {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase
    .from("responsibles")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name", { ascending: true });
  return error
    ? unavailable()
    : { records: (data ?? []) as Responsible[], success: true as const };
}

export async function createCategory(
  table: "action_categories" | "checklist_categories",
  name: string,
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data: deleted } = await supabase.from(table).select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await supabase.from(table).insert({ name });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await supabase.from(table).select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error
    ? unavailable("Não foi possível salvar esta categoria.")
    : { success: true as const };
}

export async function updateCategory(
  table: "action_categories" | "checklist_categories",
  id: string,
  values: { is_active?: boolean; name?: string },
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase.from(table).update(values).eq("id", id);
  return error
    ? unavailable("Não foi possível atualizar esta categoria.")
    : { success: true as const };
}

export async function createResponsible(values: {
  email?: string;
  name: string;
  phone?: string;
  role?: string;
}) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data: deleted } = await supabase.from("responsibles").select("id").eq("name", values.name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await supabase.from("responsibles").insert({
    email: values.email || null,
    name: values.name,
    phone: values.phone || null,
    role: values.role || null,
  });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await supabase.from("responsibles").select("id").eq("name", values.name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error
    ? unavailable("Não foi possível salvar este responsável.")
    : { success: true as const };
}

export async function updateResponsible(
  id: string,
  values: {
    email?: string;
    is_active?: boolean;
    name?: string;
    phone?: string;
    role?: string;
  },
) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase
    .from("responsibles")
    .update({
      ...values,
      email: values.email === undefined ? undefined : values.email || null,
      phone: values.phone === undefined ? undefined : values.phone || null,
      role: values.role === undefined ? undefined : values.role || null,
    })
    .eq("id", id);
  return error
    ? unavailable("Não foi possível atualizar este responsável.")
    : { success: true as const };
}

export function activeNames<T extends { is_active: boolean; name: string }>(
  records: readonly T[],
) {
  return records.filter((record) => record.is_active).map((record) => record.name);
}
