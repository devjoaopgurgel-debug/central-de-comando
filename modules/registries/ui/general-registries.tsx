"use client";

import { useState } from "react";

import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
import type { HistoryEntityType } from "@/modules/history/domain/history";
import type { Responsible } from "@/services/registries/general-registries.service";

type Category = { id: string; is_active: boolean; name: string };
type Tab =
  | "action"
  | "checklist"
  | "responsible"
  | "visit"
  | "maintenance"
  | "document"
  | "supplier"
  | "unit"
  | "property";
type CategoryTab = Exclude<Tab, "responsible">;

const HISTORY_ENTITY_BY_TAB: Record<Tab, HistoryEntityType> = {
  action: "action_category",
  checklist: "checklist_category",
  document: "document_category",
  maintenance: "maintenance_type",
  responsible: "responsible",
  property: "store_property_type",
  supplier: "supplier_category",
  unit: "store_unit_type",
  visit: "visit_type",
};

export function GeneralRegistries({
  actionCategories,
  checklistCategories,
  createCategory,
  createResponsible,
  responsibles,
  setCategoryStatus,
  setResponsibleStatus,
  updateCategory,
  updateResponsible,
  visitTypes,
  maintenanceTypes,
  documentCategories,
  supplierCategories,
  storeUnitTypes,
  storePropertyTypes,
}: {
  actionCategories: Category[];
  checklistCategories: Category[];
  createCategory: (
    type: CategoryTab,
    formData: FormData,
  ) => void | Promise<void>;
  createResponsible: (formData: FormData) => void | Promise<void>;
  responsibles: Responsible[];
  setCategoryStatus: (
    type: CategoryTab,
    id: string,
    isActive: boolean,
  ) => void | Promise<void>;
  setResponsibleStatus: (id: string, isActive: boolean) => void | Promise<void>;
  updateCategory: (
    type: CategoryTab,
    id: string,
    formData: FormData,
  ) => void | Promise<void>;
  updateResponsible: (id: string, formData: FormData) => void | Promise<void>;
  visitTypes: Category[];
  maintenanceTypes: Category[];
  documentCategories: Category[];
  supplierCategories: Category[];
  storePropertyTypes: Category[];
  storeUnitTypes: Category[];
}) {
  const [tab, setTab] = useState<Tab>("action");
  const tabs: { id: Tab; label: string }[] = [
    { id: "action", label: "Categorias de Ação" },
    { id: "checklist", label: "Categorias de Checklist" },
    { id: "visit", label: "Tipos de Visita" },
    { id: "maintenance", label: "Tipos de Manutenção" },
    { id: "document", label: "Categorias de Documento" },
    { id: "supplier", label: "Categorias de Fornecedor" },
    { id: "unit", label: "Tipos de Unidade" },
    { id: "property", label: "Tipos de Propriedade" },
    { id: "responsible", label: "Responsáveis" },
  ];
  const categories =
    tab === "action"
      ? actionCategories
      : tab === "checklist"
        ? checklistCategories
        : tab === "visit"
          ? visitTypes
          : tab === "maintenance"
            ? maintenanceTypes
            : tab === "document"
              ? documentCategories
              : tab === "supplier"
                ? supplierCategories
                : tab === "unit"
                  ? storeUnitTypes
                  : storePropertyTypes;
  const registryNoun =
    tab === "visit"
      ? "tipo de visita"
      : tab === "maintenance"
        ? "tipo de manutenção"
        : tab === "document"
          ? "categoria de documento"
          : tab === "supplier"
            ? "categoria de fornecedor"
            : tab === "unit"
              ? "tipo de unidade"
              : tab === "property"
                ? "tipo de propriedade"
                : "categoria";

  return (
    <section className="mt-7">
      <div
        aria-label="Tipos de cadastro"
        className="border-line flex gap-1 overflow-x-auto border-b pb-2"
        role="tablist"
      >
        {tabs.map((item) => (
          <button
            aria-selected={tab === item.id}
            className={`rounded-control min-h-10 shrink-0 px-3 text-sm font-bold transition-colors ${tab === item.id ? "bg-primary text-white" : "text-ink-muted hover:bg-surface-muted"}`}
            key={item.id}
            onClick={() => setTab(item.id)}
            role="tab"
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "responsible" ? (
        <div className="mt-5 grid gap-4">
          <form
            action={createResponsible}
            className="border-line bg-surface grid gap-3 border p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]"
          >
            <input
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              name="name"
              placeholder="Nome do responsável"
              required
            />
            <input
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              name="role"
              placeholder="Cargo opcional"
            />
            <input
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              name="phone"
              placeholder="Telefone opcional"
            />
            <input
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              name="email"
              placeholder="E-mail opcional"
              type="email"
            />
            <button
              className="rounded-control bg-accent min-h-10 px-4 text-sm font-bold text-white"
              type="submit"
            >
              Adicionar
            </button>
          </form>
          <RegistryEmpty
            records={responsibles}
            text="Cadastre responsáveis para reaproveitar nomes em ações e auditorias."
          />
          {responsibles.map((item) => (
            <div
              className="border-line bg-surface grid gap-3 border p-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto_auto_auto_auto]"
              key={item.id}
            >
              <form
                action={updateResponsible.bind(null, item.id)}
                className="contents"
              >
                <input
                  className="rounded-control border-line min-h-10 border px-3 text-sm"
                  defaultValue={item.name}
                  name="name"
                  required
                />
                <input
                  className="rounded-control border-line min-h-10 border px-3 text-sm"
                  defaultValue={item.role ?? ""}
                  name="role"
                  placeholder="Cargo"
                />
                <input
                  className="rounded-control border-line min-h-10 border px-3 text-sm"
                  defaultValue={item.phone ?? ""}
                  name="phone"
                  placeholder="Telefone"
                />
                <input
                  className="rounded-control border-line min-h-10 border px-3 text-sm"
                  defaultValue={item.email ?? ""}
                  name="email"
                  placeholder="E-mail"
                  type="email"
                />
                <span
                  className={`inline-flex min-h-10 items-center text-xs font-bold ${item.is_active ? "text-healthy" : "text-ink-muted"}`}
                >
                  {item.is_active ? "Ativo" : "Inativo"}
                </span>
                <button
                  className="rounded-control border-line min-h-10 border px-3 text-xs font-bold"
                  type="submit"
                >
                  Salvar
                </button>
              </form>
              <form
                action={setResponsibleStatus.bind(
                  null,
                  item.id,
                  !item.is_active,
                )}
              >
                <button
                  className="rounded-control text-primary min-h-10 w-full px-3 text-xs font-bold"
                  type="submit"
                >
                  {item.is_active ? "Inativar" : "Ativar"}
                </button>
              </form>
              <RecordDeleteDialog
                entityType={HISTORY_ENTITY_BY_TAB.responsible}
                id={item.id}
                name={item.name}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-4">
          <form
            action={createCategory.bind(null, tab)}
            className="border-line bg-surface flex flex-col gap-3 border p-4 sm:flex-row"
          >
            <input
              className="rounded-control border-line min-h-10 flex-1 border px-3 text-sm"
              name="name"
              placeholder={`Nome ${registryNoun === "categoria" || registryNoun.startsWith("categoria") ? "da categoria" : `do ${registryNoun}`}`}
              required
            />
            <button
              className="rounded-control bg-accent min-h-10 px-4 text-sm font-bold text-white"
              type="submit"
            >
              Adicionar {registryNoun}
            </button>
          </form>
          <RegistryEmpty
            records={categories}
            text={
              tab === "visit"
                ? "Cadastre tipos ativos para usar no agendamento de visitas."
                : tab === "maintenance"
                  ? "Cadastre tipos ativos para registrar ocorrências de manutenção."
                  : tab === "unit"
                    ? "Cadastre os formatos de operação disponíveis no formulário de unidade."
                    : tab === "property"
                      ? "Cadastre as relações de propriedade disponíveis no formulário de unidade."
                  : "Cadastre categorias para manter os preenchimentos consistentes."
            }
          />
          {categories.map((item) => (
            <div
              className="border-line bg-surface flex flex-col gap-3 border p-4 sm:flex-row"
              key={item.id}
            >
              <form
                action={updateCategory.bind(null, tab, item.id)}
                className="flex flex-1 flex-col gap-3 sm:flex-row"
              >
                <input
                  className="rounded-control border-line min-h-10 flex-1 border px-3 text-sm"
                  defaultValue={item.name}
                  name="name"
                  required
                />
                <span
                  className={`inline-flex min-h-10 items-center px-2 text-xs font-bold ${item.is_active ? "text-healthy" : "text-ink-muted"}`}
                >
                  {item.is_active ? "Ativo" : "Inativo"}
                </span>
                <button
                  className="rounded-control border-line min-h-10 px-3 text-xs font-bold"
                  type="submit"
                >
                  Salvar
                </button>
              </form>
              <form
                action={setCategoryStatus.bind(
                  null,
                  tab,
                  item.id,
                  !item.is_active,
                )}
              >
                <button
                  className="rounded-control text-primary min-h-10 w-full px-3 text-xs font-bold"
                  type="submit"
                >
                  {item.is_active ? "Inativar" : "Ativar"}
                </button>
              </form>
              <RecordDeleteDialog
                entityType={HISTORY_ENTITY_BY_TAB[tab]}
                id={item.id}
                name={item.name}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function RegistryEmpty<T>({ records, text }: { records: T[]; text: string }) {
  return records.length ? null : (
    <p className="text-ink-muted py-5 text-sm">{text}</p>
  );
}
