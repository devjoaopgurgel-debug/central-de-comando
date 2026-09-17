"use client";
import { useActionState } from "react";
import { StateCityFields } from "@/modules/stores/ui/state-city-fields";
import type {
  Supplier,
  SupplierCategory,
} from "@/modules/suppliers/domain/supplier";
const initial: { fieldErrors?: Record<string, string[]>; message?: string } =
  {};
export function SupplierForm({
  action,
  item,
  categories,
}: {
  action: (state: typeof initial, form: FormData) => Promise<typeof initial>;
  item?: Supplier;
  categories: SupplierCategory[];
}) {
  const [state, submit] = useActionState(action, initial);
  const error = (n: string) => state.fieldErrors?.[n]?.[0];
  return (
    <form action={submit} className="mt-7 grid gap-5">
      <section className="border-line bg-surface border p-5">
        <h2 className="font-bold">Identificação</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Nome *"
            name="name"
            value={item?.name}
            error={error("name")}
          />
          <Field
            label="Razão social"
            name="legal_name"
            value={item?.legal_name}
          />
          <label className="grid gap-1.5 text-sm font-semibold">
            Categoria
            <select
              className="rounded-control border-line min-h-10 border px-3"
              defaultValue={item?.supplier_category_id ?? ""}
              name="supplier_category_id"
            >
              <option value="">Sem categoria</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="CNPJ"
            name="cnpj"
            value={item?.cnpj}
            error={error("cnpj")}
          />
        </div>
      </section>
      <section className="border-line bg-surface border p-5">
        <h2 className="font-bold">Contato</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field
            label="Contato principal"
            name="contact_name"
            value={item?.contact_name}
          />
          <Field label="Telefone" name="phone" value={item?.phone} />
          <Field label="WhatsApp" name="whatsapp" value={item?.whatsapp} />
          <Field
            label="E-mail"
            name="email"
            value={item?.email}
            error={error("email")}
          />
        </div>
      </section>
      <section className="border-line bg-surface border p-5">
        <h2 className="font-bold">Localização</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <StateCityFields
            optional
            defaultCity={item?.city ?? ""}
            defaultState={item?.state ?? ""}
            stateError={error("state")}
          />
          <div className="sm:col-span-2">
            <Field label="Endereço" name="address" value={item?.address} />
          </div>
        </div>
      </section>
      <section className="border-line bg-surface border p-5">
        <label className="grid gap-1.5 text-sm font-semibold">
          Observações
          <textarea
            className="rounded-control border-line min-h-24 border p-3"
            defaultValue={item?.notes ?? ""}
            name="notes"
          />
        </label>
      </section>
      {state.message && <p className="text-critical">{state.message}</p>}
      <button className="rounded-control bg-accent min-h-10 w-fit px-4 text-sm font-bold text-white">
        {item ? "Salvar alterações" : "Cadastrar fornecedor"}
      </button>
    </form>
  );
}
function Field({
  label,
  name,
  value,
  error,
}: {
  label: string;
  name: string;
  value?: string | null;
  error?: string;
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      <input
        className="rounded-control border-line min-h-10 border px-3"
        defaultValue={value ?? ""}
        name={name}
      />
      {error && <span className="text-critical text-xs">{error}</span>}
    </label>
  );
}
