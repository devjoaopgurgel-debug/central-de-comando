import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import {
  DOCUMENT_BUCKET,
  documentValidity,
  type DocumentCategory,
  type DocumentRecord,
} from "@/modules/documents/domain/document";
import {
  documentMetadataSchema,
  validateDocumentFile,
} from "@/schemas/document.schema";

type Failure = { message: string; success: false };
type Store = { code: string; id: string; name: string };
export type DocumentWithStore = DocumentRecord & { store: Store };
export type DocumentFilters = {
  categoryId?: string;
  q?: string;
  status?: "active" | "all" | "archived";
  storeId?: string;
  type?: string;
  validity?: "expired" | "soon" | "valid" | "without_expiry";
};
export type DocumentContext =
  | { id: string; kind: "action" }
  | { id: string; kind: "audit" }
  | { id: string; kind: "visit" }
  | { id: string; kind: "maintenance" };

const unavailable = (
  message = "Os documentos estão indisponíveis no momento. Tente novamente.",
): Failure => ({ message, success: false });
const uuid = (value: string | undefined | null) =>
  Boolean(value && z.string().uuid().safeParse(value).success);

async function client() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  return error || !data?.claims?.sub ? null : supabase;
}

function todayInFortaleza() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Fortaleza",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts();
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function mapDocument(row: Record<string, unknown>): DocumentWithStore | null {
  const { stores, ...document } = row as DocumentRecord & {
    stores: Store | Store[] | null;
  };
  const store = Array.isArray(stores) ? stores[0] : stores;
  return store ? { ...document, store } : null;
}

function extension(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

async function contextBelongsToStore(
  supabase: NonNullable<Awaited<ReturnType<typeof client>>>,
  context: DocumentContext,
  storeId: string,
) {
  const table =
    context.kind === "action"
      ? "action_plans"
      : context.kind === "audit"
        ? "audits"
        : context.kind === "visit"
          ? "field_visits"
          : "maintenance_requests";
  const { data, error } = await supabase
    .from(table)
    .select("store_id")
    .eq("id", context.id)
    .maybeSingle();
  return !error && data?.store_id === storeId;
}

export async function listDocumentCategories() {
  const supabase = await client();
  if (!supabase) return unavailable("Categorias de documento indisponíveis.");
  const { data, error } = await supabase
    .from("document_categories")
    .select("*")
    .is("deleted_at", null)
    .order("is_active", { ascending: false })
    .order("name");
  return error
    ? unavailable("Categorias de documento indisponíveis.")
    : { records: (data ?? []) as DocumentCategory[], success: true as const };
}

export async function createDocumentCategory(name: string) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data: deleted } = await supabase.from("document_categories").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
  if (deleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  const { error } = await supabase.from("document_categories").insert({ name });
  if (error?.code === "23505") {
    const { data: racedDeleted } = await supabase.from("document_categories").select("id").eq("name", name).not("deleted_at", "is", null).maybeSingle();
    if (racedDeleted) return unavailable("Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.");
  }
  return error
    ? unavailable("Não foi possível salvar a categoria de documento.")
    : { success: true as const };
}

export async function updateDocumentCategory(
  id: string,
  values: { is_active?: boolean; name?: string },
) {
  const supabase = await client();
  if (!supabase || !uuid(id)) return unavailable();
  const { error } = await supabase
    .from("document_categories")
    .update(values)
    .eq("id", id);
  return error
    ? unavailable("Não foi possível atualizar a categoria de documento.")
    : { success: true as const };
}

export async function listDocuments(filters: DocumentFilters = {}) {
  const supabase = await client();
  if (!supabase) return unavailable();
  let query = supabase
    .from("documents")
    .select("*, stores!inner(id, code, name)")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (filters.storeId) query = query.eq("store_id", filters.storeId);
  if (filters.categoryId)
    query = query.eq("document_category_id", filters.categoryId);
  if (filters.status === "active") query = query.eq("is_archived", false);
  if (filters.status === "archived") query = query.eq("is_archived", true);
  const { data, error } = await query;
  if (error) return unavailable();
  const today = todayInFortaleza();
  const items = (data ?? [])
    .map((row) => mapDocument(row as Record<string, unknown>))
    .filter((item): item is DocumentWithStore => Boolean(item))
    .filter((item) => {
      const validity = documentValidity(item, today);
      const text =
        `${item.title} ${item.original_file_name} ${item.store.code} ${item.store.name} ${item.document_category_name_snapshot ?? ""}`.toLowerCase();
      return (
        (!filters.q || text.includes(filters.q.toLowerCase())) &&
        (!filters.type ||
          extension(item.original_file_name) === filters.type) &&
        (!filters.validity ||
          (filters.validity === "without_expiry"
            ? validity === "none"
            : validity === filters.validity))
      );
    });
  items.sort((a, b) => {
    const rank = (item: DocumentWithStore) =>
      item.is_archived
        ? 3
        : documentValidity(item, today) === "expired"
          ? 0
          : documentValidity(item, today) === "soon"
            ? 1
            : 2;
    return rank(a) - rank(b) || b.created_at.localeCompare(a.created_at);
  });
  return { items, success: true as const, today };
}

export async function listDocumentsForContext(
  context: DocumentContext,
  storeId?: string,
) {
  if (!uuid(context.id))
    return { items: [] as DocumentWithStore[], success: true as const };
  const supabase = await client();
  if (!supabase) return unavailable();
  const column =
    context.kind === "action"
      ? "action_plan_id"
      : context.kind === "audit"
        ? "audit_id"
        : context.kind === "visit"
          ? "field_visit_id"
          : "maintenance_request_id";
  let query = supabase
    .from("documents")
    .select("*, stores!inner(id, code, name)")
    .eq(column, context.id)
    .is("deleted_at", null)
    .eq("is_archived", false)
    .order("created_at", { ascending: false });
  if (storeId) query = query.eq("store_id", storeId);
  const { data, error } = await query;
  return error
    ? unavailable()
    : {
        items: (data ?? [])
          .map((row) => mapDocument(row as Record<string, unknown>))
          .filter((item): item is DocumentWithStore => Boolean(item)),
        success: true as const,
      };
}

export async function getDocument(id: string) {
  if (!uuid(id)) return { kind: "not_found" as const, success: false as const };
  const supabase = await client();
  if (!supabase) return unavailable();
  const { data, error } = await supabase
    .from("documents")
    .select("*, stores!inner(id, code, name)")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) return unavailable();
  const item = data ? mapDocument(data as Record<string, unknown>) : null;
  return item
    ? { item, success: true as const }
    : { kind: "not_found" as const, success: false as const };
}

export async function createDocumentSignedUrl(
  item: Pick<DocumentRecord, "file_path">,
) {
  const supabase = await client();
  if (!supabase) return null;
  const { data, error } = await supabase.storage
    .from(DOCUMENT_BUCKET)
    .createSignedUrl(item.file_path, 60 * 10);
  return error ? null : (data?.signedUrl ?? null);
}

export async function removeDocumentFile(path: string) {
  const supabase = await client();
  if (!supabase) return unavailable();
  const { error } = await supabase.storage.from(DOCUMENT_BUCKET).remove([path]);
  return error
    ? unavailable("Não foi possível remover o arquivo do documento.")
    : { success: true as const };
}

export async function createDocument(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = documentMetadataSchema.safeParse(raw);
  const file = formData.get("file");
  if (!parsed.success)
    return unavailable(
      parsed.error.issues[0]?.message ?? "Revise os campos do documento.",
    );
  if (!(file instanceof File))
    return unavailable("Selecione o arquivo do documento.");
  const fileError = validateDocumentFile(file);
  if (fileError) return unavailable(fileError);
  const supabase = await client();
  if (!supabase) return unavailable();
  const values = parsed.data;
  const contexts = [
    values.action_plan_id
      ? { id: values.action_plan_id, kind: "action" as const }
      : null,
    values.audit_id ? { id: values.audit_id, kind: "audit" as const } : null,
    values.field_visit_id
      ? { id: values.field_visit_id, kind: "visit" as const }
      : null,
    values.maintenance_request_id
      ? { id: values.maintenance_request_id, kind: "maintenance" as const }
      : null,
  ].filter((context): context is DocumentContext => Boolean(context));
  const context = contexts[0];
  if (
    context &&
    !(await contextBelongsToStore(supabase, context, values.store_id))
  )
    return unavailable(
      "O contexto informado não pertence à unidade selecionada.",
    );
  let category: { id: string; name: string } | null = null;
  if (values.document_category_id) {
    const { data } = await supabase
      .from("document_categories")
      .select("id, name")
      .eq("id", values.document_category_id)
      .eq("is_active", true)
      .maybeSingle();
    category = data;
    if (!category)
      return unavailable("Selecione uma categoria de documento ativa.");
  }
  const documentId = crypto.randomUUID();
  const path = `${values.store_id}/${documentId}/${crypto.randomUUID()}.${extension(file.name)}`;
  const { error: uploadError } = await supabase.storage
    .from(DOCUMENT_BUCKET)
    .upload(path, new Uint8Array(await file.arrayBuffer()), {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError)
    return unavailable("Não foi possível enviar o arquivo. Tente novamente.");
  const { data, error } = await supabase
    .from("documents")
    .insert({
      action_plan_id: values.action_plan_id ?? null,
      audit_id: values.audit_id ?? null,
      description: values.description ?? null,
      document_category_id: category?.id ?? null,
      document_category_name_snapshot: category?.name ?? null,
      document_date: values.document_date ?? null,
      expires_on: values.expires_on ?? null,
      field_visit_id: values.field_visit_id ?? null,
      file_path: path,
      file_size_bytes: file.size,
      id: documentId,
      maintenance_request_id: values.maintenance_request_id ?? null,
      mime_type: file.type,
      original_file_name: file.name,
      store_id: values.store_id,
      title: values.title,
    })
    .select("id")
    .maybeSingle();
  if (error || !data) {
    await supabase.storage.from(DOCUMENT_BUCKET).remove([path]);
    return unavailable(
      "Não foi possível salvar o documento. O envio foi desfeito.",
    );
  }
  return { id: data.id, success: true as const };
}

export async function updateDocument(id: string, formData: FormData) {
  const parsed = documentMetadataSchema.safeParse(
    Object.fromEntries(formData.entries()),
  );
  if (!uuid(id) || !parsed.success)
    return unavailable(
      parsed.success
        ? "Documento não encontrado."
        : (parsed.error.issues[0]?.message ?? "Revise os campos do documento."),
    );
  const current = await getDocument(id);
  if (!current.success) return unavailable("Documento não encontrado.");
  if (
    current.item.store_id !== parsed.data.store_id ||
    parsed.data.action_plan_id ||
    parsed.data.audit_id ||
    parsed.data.field_visit_id ||
    parsed.data.maintenance_request_id
  )
    return unavailable(
      "O arquivo e o vínculo operacional não podem ser alterados nesta etapa.",
    );
  const supabase = await client();
  if (!supabase) return unavailable();
  let category: { id: string; name: string } | null = null;
  if (parsed.data.document_category_id) {
    const { data } = await supabase
      .from("document_categories")
      .select("id, name")
      .eq("id", parsed.data.document_category_id)
      .maybeSingle();
    category = data;
    if (!category) return unavailable("Selecione uma categoria válida.");
  }
  const { error } = await supabase
    .from("documents")
    .update({
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      document_date: parsed.data.document_date ?? null,
      expires_on: parsed.data.expires_on ?? null,
      document_category_id: category?.id ?? null,
      document_category_name_snapshot: category?.name ?? null,
    })
    .eq("id", id);
  return error
    ? unavailable("Não foi possível atualizar o documento.")
    : { success: true as const };
}

export async function setDocumentArchived(id: string, isArchived: boolean) {
  const supabase = await client();
  if (!supabase || !uuid(id)) return unavailable();
  const { error } = await supabase
    .from("documents")
    .update({ is_archived: isArchived })
    .eq("id", id);
  return error
    ? unavailable("Não foi possível atualizar o arquivamento.")
    : { success: true as const };
}
