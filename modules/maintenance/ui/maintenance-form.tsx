"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { saveMaintenanceAction } from "@/app/(protected)/manutencoes/actions";
import {
  MaintenanceRequest,
  MaintenanceType,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_PRIORITY_LABELS,
} from "@/modules/maintenance/domain/maintenance";
import type { Store } from "@/modules/stores/domain/store";
import type { Supplier } from "@/modules/suppliers/domain/supplier";
const initial = {} as { message?: string };
export function MaintenanceForm({
  stores,
  types,
  responsibleNames,
  item,
  defaultStoreId,
  suppliers = [],
}: {
  stores: Store[];
  types: MaintenanceType[];
  responsibleNames: string[];
  item?: MaintenanceRequest;
  defaultStoreId?: string;
  suppliers?: Supplier[];
}) {
  void responsibleNames;
  const [state, action] = useActionState(
    saveMaintenanceAction.bind(null, item?.id ?? null),
    initial,
  );
  const [registered, setRegistered] = useState(Boolean(item?.supplier_id));
  return (
    <form action={action} className="mt-7 grid gap-5">
      <section className="border-line bg-surface grid gap-4 border p-5 sm:grid-cols-2">
        <Field
          label="Unidade *"
          name="store_id"
          options={stores.map((s): [string, string] => [
            s.id,
            `${s.code} · ${s.name}`,
          ])}
          value={item?.store_id ?? defaultStoreId}
        />
        <Field
          label="Tipo de manutenção *"
          name="maintenance_type_id"
          options={types.map((t): [string, string] => [t.id, t.name])}
          value={item?.maintenance_type_id}
        />
        <Text label="Título *" name="title" value={item?.title} />
        <label className="grid gap-1 text-sm font-bold">
          Descrição *
          <textarea
            className="rounded-control border-line min-h-24 border p-3"
            defaultValue={item?.description}
            name="description"
            required
          />
        </label>
      </section>
      <section className="border-line bg-surface grid gap-4 border p-5 sm:grid-cols-3">
        <Field
          label="Prioridade *"
          name="priority"
          options={MAINTENANCE_PRIORITIES.map((p): [string, string] => [
            p,
            MAINTENANCE_PRIORITY_LABELS[p],
          ])}
          value={item?.priority ?? "MEDIUM"}
        />
        <Text
          label="Responsável"
          name="responsible_name"
          value={item?.responsible_name}
        />
        <Text
          label="Prazo"
          name="due_date"
          type="date"
          value={item?.due_date}
        />
      </section>
      <section className="border-line bg-surface border p-5">
        <div className="flex justify-between">
          <h2 className="font-bold">Fornecedor e custo</h2>
          <Link
            className="text-primary text-xs font-bold"
            href="/fornecedores/novo"
          >
            Cadastrar fornecedor
          </Link>
        </div>
        <div className="mt-3 flex gap-4 text-sm">
          <label>
            <input
              checked={registered}
              onChange={() => setRegistered(true)}
              type="radio"
            />{" "}
            Cadastrado
          </label>
          <label>
            <input
              checked={!registered}
              onChange={() => setRegistered(false)}
              type="radio"
            />{" "}
            Manual
          </label>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {registered ? (
            <Field
              label="Fornecedor cadastrado"
              name="supplier_id"
              options={[
                ["", "Nenhum fornecedor"],
                ...suppliers.map((s): [string, string] => [
                  s.id,
                  `${s.name}${s.is_active ? "" : " (inativo)"}`,
                ]),
              ]}
              value={item?.supplier_id ?? undefined}
            />
          ) : (
            <Text
              label="Fornecedor manual"
              name="supplier_name"
              value={item?.supplier_name}
            />
          )}
          <Text
            label="Custo estimado (R$)"
            name="estimated_cost"
            type="number"
            value={item?.estimated_cost?.toString()}
          />
        </div>
      </section>
      {state.message && <p className="text-critical">{state.message}</p>}
      <button className="rounded-control bg-accent min-h-10 w-fit px-4 font-bold text-white">
        {item ? "Salvar alterações" : "Registrar ocorrência"}
      </button>
    </form>
  );
}
function Text({
  label,
  name,
  value,
  type = "text",
}: {
  label: string;
  name: string;
  value?: string | null;
  type?: string;
}) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      {label}
      <input
        className="rounded-control border-line min-h-10 border px-3"
        defaultValue={value ?? ""}
        name={name}
        type={type}
      />
    </label>
  );
}
function Field({
  label,
  name,
  value,
  options,
}: {
  label: string;
  name: string;
  value?: string;
  options: [string, string][];
}) {
  return (
    <label className="grid gap-1 text-sm font-bold">
      {label}
      <select
        className="rounded-control border-line min-h-10 border px-3"
        defaultValue={value ?? ""}
        name={name}
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
