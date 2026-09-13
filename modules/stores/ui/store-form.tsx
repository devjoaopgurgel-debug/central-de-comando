"use client";

import { ArrowLeft, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  createStoreAction,
  updateStoreAction,
} from "@/app/(protected)/unidades/actions";
import {
  initialStoreFormState,
  type StoreFormState,
} from "@/app/(protected)/unidades/store-form-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  STORE_OWNERSHIP_TYPES,
  STORE_OWNERSHIP_TYPE_LABELS,
  STORE_STATUSES,
  STORE_STATUS_META,
  STORE_UNIT_TYPES,
  STORE_UNIT_TYPE_LABELS,
  type Store,
} from "@/modules/stores/domain/store";

type StoreFormProps =
  | { mode: "create"; store?: never; suggestedCode: string }
  | { mode: "edit"; store: Store; suggestedCode?: never };

function SaveButton({ mode }: { mode: StoreFormProps["mode"] }) {
  const { pending } = useFormStatus();

  return (
    <Button
      disabled={pending}
      icon={
        pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Save aria-hidden="true" className="size-4" />
        )
      }
      type="submit"
    >
      {pending
        ? "Salvando…"
        : mode === "create"
          ? "Criar unidade"
          : "Salvar alterações"}
    </Button>
  );
}

export function StoreForm(props: StoreFormProps) {
  const store = props.mode === "edit" ? props.store : undefined;
  const action: (
    state: StoreFormState,
    formData: FormData,
  ) => Promise<StoreFormState> =
    props.mode === "edit"
      ? updateStoreAction.bind(null, props.store.id)
      : createStoreAction;
  const [state, formAction] = useActionState(action, initialStoreFormState);

  return (
    <form action={formAction} className="mt-7 grid gap-5" noValidate>
      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Identificação e localização</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">
            Informe os dados que identificam a unidade no cadastro mestre.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            autoCapitalize="characters"
            defaultValue={store?.code ?? props.suggestedCode}
            error={state.fieldErrors?.code?.[0]}
            hint="Formato obrigatório: UND-01"
            id="code"
            label="Código"
            maxLength={6}
            name="code"
            placeholder="UND-01"
          />
          <Input
            defaultValue={store?.name}
            error={state.fieldErrors?.name?.[0]}
            id="name"
            label="Nome da unidade"
            name="name"
            placeholder="Nome de identificação"
          />
          <Input
            defaultValue={store?.city}
            error={state.fieldErrors?.city?.[0]}
            id="city"
            label="Cidade"
            name="city"
          />
          <Input
            autoCapitalize="characters"
            className="uppercase"
            defaultValue={store?.state}
            error={state.fieldErrors?.state?.[0]}
            id="state"
            label="UF"
            maxLength={2}
            name="state"
            placeholder="CE"
          />
          <div className="sm:col-span-2">
            <Textarea
              defaultValue={store?.address}
              error={state.fieldErrors?.address?.[0]}
              id="address"
              label="Endereço"
              name="address"
              placeholder="Logradouro, número e complemento"
              rows={3}
            />
          </div>
          <Input
            defaultValue={store?.manager_name}
            error={state.fieldErrors?.manager_name?.[0]}
            id="manager_name"
            label="Gerente responsável"
            name="manager_name"
          />
          <Input
            defaultValue={store?.opening_date}
            error={state.fieldErrors?.opening_date?.[0]}
            id="opening_date"
            label="Data de abertura"
            name="opening_date"
            type="date"
          />
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Operação</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">
            Classifique a unidade e registre sua situação atual.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            defaultValue={store?.unit_type ?? "STREET"}
            error={state.fieldErrors?.unit_type?.[0]}
            id="unit_type"
            label="Tipo de unidade"
            name="unit_type"
          >
            {STORE_UNIT_TYPES.map((type) => (
              <option key={type} value={type}>
                {STORE_UNIT_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
          <Select
            defaultValue={store?.ownership_type ?? "OWNED"}
            error={state.fieldErrors?.ownership_type?.[0]}
            id="ownership_type"
            label="Tipo de propriedade"
            name="ownership_type"
          >
            {STORE_OWNERSHIP_TYPES.map((type) => (
              <option key={type} value={type}>
                {STORE_OWNERSHIP_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
          <Input
            defaultValue={store?.employees_count ?? 0}
            error={state.fieldErrors?.employees_count?.[0]}
            id="employees_count"
            label="Quantidade de funcionários"
            min={0}
            name="employees_count"
            step={1}
            type="number"
          />
          <Select
            defaultValue={store?.status ?? "ACTIVE"}
            error={state.fieldErrors?.status?.[0]}
            id="status"
            label="Status operacional"
            name="status"
          >
            {STORE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STORE_STATUS_META[status].label}
              </option>
            ))}
          </Select>
          <div className="sm:col-span-2">
            <Checkbox
              defaultChecked={store?.is_active ?? true}
              description="Unidades inativas continuam disponíveis nos filtros e no histórico do cadastro."
              id="is_active"
              label="Cadastro ativo"
              name="is_active"
            />
          </div>
        </div>
      </Card>

      {state.message ? (
        <p
          className="border-critical/30 text-critical rounded-md border bg-[#f8e8e5] px-4 py-3 text-sm"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <div className="border-line flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
        <Link
          className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-10 items-center justify-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors"
          href={
            props.mode === "edit" ? `/unidades/${props.store.id}` : "/unidades"
          }
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Cancelar
        </Link>
        <SaveButton mode={props.mode} />
      </div>
    </form>
  );
}
