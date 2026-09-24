import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  type FieldVisit,
  type VisitStatus,
  type VisitType,
  visitIsOverdue,
} from "@/modules/visits/domain/field-visit";
import type { FieldVisitInput, VisitNotesInput } from "@/schemas/field-visit.schema";

type Failure = { message: string; success: false };
type StoreSummary = { code: string; id: string; name: string };
export type VisitWithStore = FieldVisit & { store: StoreSummary };
export type VisitListResult = { visits: VisitWithStore[]; success: true } | Failure;
export type VisitDetailResult = { success: true; visit: VisitWithStore } | Failure | { kind: "not_found"; success: false };
export type VisitTypeResult = { records: VisitType[]; success: true } | Failure;

const unavailable = (message = "As visitas estão indisponíveis no momento. Tente novamente."): Failure => ({ message, success: false });

async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}

function mapVisit(data: Record<string, unknown>): VisitWithStore | null {
  const { stores, ...visit } = data as FieldVisit & { stores: StoreSummary | StoreSummary[] | null };
  const store = Array.isArray(stores) ? stores[0] : stores;
  return store ? { ...visit, store } : null;
}

export async function listVisitTypes(): Promise<VisitTypeResult> {
  const supabase = await client();
  if (!supabase) return unavailable("Tipos de visita estão indisponíveis no momento.");
  const { data, error } = await supabase
    .from("visit_types")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name", { ascending: true });
  return error ? unavailable("Tipos de visita estão indisponíveis no momento.") : { records: data ?? [], success: true };
}

export async function createVisitType(name: string) {
  const supabase = await client();
  if (!supabase) return unavailable("Não foi possível salvar este tipo de visita.");
  const { data: deleted } = await supabase.from("visit_types").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await supabase.from("visit_types").insert({ name });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await supabase.from("visit_types").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error ? unavailable("Não foi possível salvar este tipo de visita.") : { success: true as const };
}

export async function updateVisitType(id: string, values: { is_active?: boolean; name?: string }) {
  const supabase = await client();
  if (!supabase) return unavailable("Não foi possível atualizar este tipo de visita.");
  const { error } = await supabase.from("visit_types").update(values).eq("id", id);
  return error ? unavailable("Não foi possível atualizar este tipo de visita.") : { success: true as const };
}

export async function listFieldVisits(filters: {
  end?: string;
  limit?: number;
  q?: string;
  responsible?: string;
  start?: string;
  status?: string;
  storeId?: string;
  today?: string;
  typeId?: string;
} = {}): Promise<VisitListResult> {
  const supabase = await client();
  if (!supabase) return unavailable();
  let query = supabase
    .from("field_visits")
    .select("*, stores!inner(id, code, name)")
    .is("deleted_at", null)
    .order("scheduled_start_at", { ascending: true });
  if (filters.storeId) query = query.eq("store_id", filters.storeId);
  if (filters.typeId) query = query.eq("visit_type_id", filters.typeId);
  if (filters.status) query = query.eq("status", filters.status as VisitStatus);
  if (filters.responsible) query = query.eq("responsible_name", filters.responsible);
  if (filters.start) query = query.gte("scheduled_start_at", `${filters.start}T00:00:00-03:00`);
  if (filters.end) query = query.lte("scheduled_start_at", `${filters.end}T23:59:59-03:00`);
  if (filters.limit) query = query.limit(filters.limit);
  const { data, error } = await query;
  if (error) return unavailable();
  const visits = (data ?? [])
    .map((row) => mapVisit(row as Record<string, unknown>))
    .filter((visit): visit is VisitWithStore => Boolean(visit))
    .filter((visit) => {
      const search = `${visit.store.code} ${visit.store.name} ${visit.visit_type_name_snapshot} ${visit.responsible_name} ${visit.objective}`.toLowerCase();
      return !filters.q || search.includes(filters.q.toLowerCase());
    });
  const now = new Date();
  visits.sort((a, b) => {
    const priority = (visit: VisitWithStore) => {
      if (visitIsOverdue(visit, now)) return 0;
      if (visit.status === "SCHEDULED" || visit.status === "IN_PROGRESS") return 1;
      return 2;
    };
    const priorityDelta = priority(a) - priority(b);
    if (priorityDelta) return priorityDelta;
    return priority(a) === 2
      ? new Date(b.scheduled_start_at).getTime() - new Date(a.scheduled_start_at).getTime()
      : new Date(a.scheduled_start_at).getTime() - new Date(b.scheduled_start_at).getTime();
  });
  return { success: true, visits };
}

export async function getFieldVisit(id: string): Promise<VisitDetailResult> {
  if (!z.string().uuid().safeParse(id).success) return { kind: "not_found", success: false };
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase
    .from("field_visits")
    .select("*, stores!inner(id, code, name)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return unavailable();
  if (!data) return { kind: "not_found", success: false };
  const visit = mapVisit(data as Record<string, unknown>);
  return visit ? { success: true, visit } : unavailable();
}

async function activeVisitType(id: string) {
  const supabase = await client();
  if (!supabase) return { type: null, supabase: null };
  const { data, error } = await supabase.from("visit_types").select("id, name").eq("id", id).eq("is_active", true).maybeSingle();
  return { supabase, type: error ? null : data };
}

export async function createFieldVisit(values: FieldVisitInput) {
  const found = await activeVisitType(values.visit_type_id);
  if (!found.supabase) return unavailable("Não foi possível agendar a visita.");
  if (!found.type) return unavailable("Selecione um tipo de visita ativo.");
  const { data, error } = await found.supabase
    .from("field_visits")
    .insert({
      notes: values.notes ?? null,
      objective: values.objective,
      responsible_name: values.responsible_name,
      scheduled_end_at: values.scheduled_end_at ?? null,
      scheduled_start_at: values.scheduled_start_at,
      status: "SCHEDULED",
      store_id: values.store_id,
      visit_type_id: found.type.id,
      visit_type_name_snapshot: found.type.name,
    })
    .select("id")
    .single();
  return error || !data ? unavailable("Não foi possível agendar a visita.") : { id: data.id, success: true as const };
}

export async function updateFieldVisit(id: string, values: FieldVisitInput) {
  const supabase = await client();
  if (!supabase) return unavailable("Não foi possível atualizar a visita.");
  const [{ data: current, error: currentError }, { data: type, error: typeError }] = await Promise.all([
    supabase.from("field_visits").select("visit_type_id, visit_type_name_snapshot").eq("id", id).maybeSingle(),
    supabase.from("visit_types").select("id, is_active, name").eq("id", values.visit_type_id).maybeSingle(),
  ]);
  if (currentError || !current || typeError || !type) return unavailable("Não foi possível atualizar a visita.");
  const keepsHistoricalType = current.visit_type_id === type.id;
  if (!type.is_active && !keepsHistoricalType) return unavailable("Selecione um tipo de visita ativo.");
  const { error } = await supabase.from("field_visits").update({
    notes: values.notes ?? null,
    objective: values.objective,
    responsible_name: values.responsible_name,
    scheduled_end_at: values.scheduled_end_at ?? null,
    scheduled_start_at: values.scheduled_start_at,
    store_id: values.store_id,
    visit_type_id: type.id,
    visit_type_name_snapshot: keepsHistoricalType ? current.visit_type_name_snapshot : type.name,
  }).eq("id", id);
  return error ? unavailable("Não foi possível atualizar a visita.") : { success: true as const };
}

export async function updateVisitNotes(id: string, values: VisitNotesInput) {
  const supabase = await client();
  if (!supabase) return unavailable("Não foi possível salvar os registros da visita.");
  const { error } = await supabase.from("field_visits").update(values).eq("id", id);
  return error ? unavailable("Não foi possível salvar os registros da visita.") : { success: true as const };
}

export async function transitionVisitStatus(id: string, next: "IN_PROGRESS" | "COMPLETED" | "CANCELED") {
  const current = await getFieldVisit(id);
  if (!current.success) return "kind" in current ? unavailable("A visita não foi encontrada.") : current;
  const now = new Date().toISOString();
  const allowed =
    (next === "IN_PROGRESS" && current.visit.status === "SCHEDULED") ||
    (next === "COMPLETED" && current.visit.status === "IN_PROGRESS") ||
    (next === "CANCELED" && (current.visit.status === "SCHEDULED" || current.visit.status === "IN_PROGRESS"));
  if (!allowed) return unavailable("Esta mudança de status não é permitida para a visita atual.");
  const supabase = await client();
  if (!supabase) return unavailable();
  const values = next === "IN_PROGRESS"
    ? { completed_at: null, started_at: current.visit.started_at ?? now, status: next }
    : next === "COMPLETED"
      ? { completed_at: now, status: next }
      : { completed_at: null, status: next };
  const { error } = await supabase.from("field_visits").update(values).eq("id", id);
  return error ? unavailable("Não foi possível atualizar o status da visita.") : { success: true as const };
}

export async function reopenFieldVisit(id: string) {
  const current = await getFieldVisit(id);
  if (!current.success) return "kind" in current ? unavailable("A visita não foi encontrada.") : current;
  if (current.visit.status !== "COMPLETED" && current.visit.status !== "CANCELED") return unavailable("Apenas visitas concluídas ou canceladas podem ser reabertas.");
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase.from("field_visits").update({
    completed_at: null,
    started_at: current.visit.started_at ?? new Date().toISOString(),
    status: "IN_PROGRESS",
  }).eq("id", id);
  return error ? unavailable("Não foi possível reabrir a visita.") : { success: true as const };
}
