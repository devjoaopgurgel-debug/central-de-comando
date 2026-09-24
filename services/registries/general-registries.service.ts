import "server-only";

import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

type Category = Database["public"]["Tables"]["action_categories"]["Row"];
export type Responsible =
  Database["public"]["Tables"]["responsibles"]["Row"];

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
