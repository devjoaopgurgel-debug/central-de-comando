"use client";

import { useActionState, useState } from "react";

import { validateDocumentFile } from "@/schemas/document.schema";

type Category = { id: string; is_active: boolean; name: string };
type Store = { code: string; id: string; name: string };
type Initial = {
  description: string | null;
  document_category_id: string | null;
  document_date: string | null;
  expires_on: string | null;
  store_id: string;
  title: string;
};
const initialState = { message: "", success: false };

export function DocumentForm({
  action,
  categories,
  initial,
  stores,
  context,
}: {
  action: (
    state: typeof initialState,
    formData: FormData,
  ) => Promise<typeof initialState>;
  categories: Category[];
  initial?: Initial;
  stores: Store[];
  context?: { id: string; kind: "action" | "audit" | "visit" | "maintenance" };
}) {
  const [state, submit, pending] = useActionState(action, initialState);
  const [fileMessage, setFileMessage] = useState("");
  const contextName =
    context?.kind === "action"
      ? "action_plan_id"
      : context?.kind === "audit"
        ? "audit_id"
        : context?.kind === "visit"
          ? "field_visit_id"
          : "maintenance_request_id";
  return (
    <form
      action={submit}
      className="mt-7 grid max-w-3xl gap-5"
      encType="multipart/form-data"
    >
      {context && <input name={contextName} type="hidden" value={context.id} />}
      {initial && (
        <input name="store_id" type="hidden" value={initial.store_id} />
      )}
      <label className="grid gap-2 text-sm font-bold">
        Unidade
        <select
          className="rounded-control border-line bg-surface min-h-11 border px-3"
          defaultValue={initial?.store_id}
          disabled={Boolean(initial)}
          name="store_id"
          required
        >
          {!initial && <option value="">Selecione a unidade</option>}
          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.code} · {store.name}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Título
        <input
          className="rounded-control border-line bg-surface min-h-11 border px-3"
          defaultValue={initial?.title}
          name="title"
          required
        />
      </label>
      <label className="grid gap-2 text-sm font-bold">
        Categoria
        <select
          className="rounded-control border-line bg-surface min-h-11 border px-3"
          defaultValue={initial?.document_category_id ?? ""}
          name="document_category_id"
        >
          <option value="">Sem categoria</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {category.is_active ? "" : " (inativa)"}
            </option>
          ))}
        </select>
      </label>
      {!initial && (
        <label className="grid gap-2 text-sm font-bold">
          Arquivo
          <input
            accept=".pdf,.png,.jpg,.jpeg,.webp,.xls,.xlsx,.doc,.docx"
            className="rounded-control border-line bg-surface min-h-11 border px-3 pt-2"
            name="file"
            onChange={(event) =>
              setFileMessage(
                event.target.files?.[0]
                  ? (validateDocumentFile(event.target.files[0]) ?? "")
                  : "",
              )
            }
            required
            type="file"
          />
          {fileMessage && (
            <span className="text-danger text-xs">{fileMessage}</span>
          )}
          <span className="text-ink-muted text-xs">
            PDF, imagens, planilhas e documentos Office; até 20 MB.
          </span>
        </label>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold">
          Data do documento
          <input
            className="rounded-control border-line bg-surface min-h-11 border px-3"
            defaultValue={initial?.document_date ?? ""}
            name="document_date"
            type="date"
          />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          Validade
          <input
            className="rounded-control border-line bg-surface min-h-11 border px-3"
            defaultValue={initial?.expires_on ?? ""}
            name="expires_on"
            type="date"
          />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-bold">
        Descrição
        <textarea
          className="rounded-control border-line bg-surface min-h-24 border px-3 py-2"
          defaultValue={initial?.description ?? ""}
          name="description"
        />
      </label>
      {state.message && (
        <p
          aria-live="polite"
          className={
            state.success ? "text-healthy text-sm" : "text-danger text-sm"
          }
        >
          {state.message}
        </p>
      )}
      <button
        className="rounded-control bg-accent min-h-11 w-fit px-5 text-sm font-bold text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Salvando…"
          : initial
            ? "Salvar informações"
            : "Enviar documento"}
      </button>
    </form>
  );
}
