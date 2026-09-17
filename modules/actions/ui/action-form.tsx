"use client";
import { useActionState } from "react";
import { saveActionPlanAction } from "@/app/(protected)/acoes/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ACTION_PRIORITIES,
  ACTION_PRIORITY_LABELS,
  ACTION_STATUSES,
  ACTION_STATUS_LABELS,
  type ActionPlan,
} from "@/modules/actions/domain/action-plan";
import type { Store } from "@/modules/stores/domain/store";
const initial: { fieldErrors?: Record<string, string[]>; message?: string } =
  {};
export function ActionForm({
  actionCategories = [],
  defaultStoreId,
  plan,
  responsibleNames = [],
  stores,
}: {
  actionCategories?: readonly string[];
  defaultStoreId?: string;
  plan?: ActionPlan;
  responsibleNames?: readonly string[];
  stores: Store[];
}) {
  const [state, action] = useActionState(
    saveActionPlanAction.bind(null, plan?.id ?? null),
    initial,
  );
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  return (
    <form action={action} className="mt-7 grid gap-5" noValidate>
      <datalist id="action-categories">
        {actionCategories.map((category) => <option key={category} value={category} />)}
      </datalist>
      <datalist id="action-responsibles">
        {responsibleNames.map((name) => <option key={name} value={name} />)}
      </datalist>
      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Contexto e plano</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">Descreva o problema com clareza para que a unidade consiga acompanhar a execução.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            defaultValue={plan?.store_id ?? defaultStoreId ?? ""}
            error={error("store_id")}
            id="store_id"
            label="Unidade *"
            name="store_id"
          >
            <option value="">Selecione</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.code} · {store.name}
              </option>
            ))}
          </Select>
          <Input
            defaultValue={plan?.title}
            error={error("title")}
            id="title"
            label="Título da ação *"
            name="title"
          />
          <div className="sm:col-span-2">
            <Textarea
              defaultValue={plan?.problem}
              error={error("problem")}
              id="problem"
              label="Problema *"
              name="problem"
              rows={3}
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              defaultValue={plan?.action_description}
              error={error("action_description")}
              id="action_description"
              label="Ação / O que será feito *"
              name="action_description"
              rows={3}
            />
          </div>
          <Input
            defaultValue={plan?.category ?? ""}
            error={error("category")}
            id="category"
            hint={actionCategories.length ? "Selecione uma opção sugerida ou mantenha um nome histórico." : "Cadastre categorias recorrentes em Cadastros Gerais."}
            label="Categoria"
            list="action-categories"
            name="category"
          />
          <Input
            defaultValue={plan?.responsible_name}
            error={error("responsible_name")}
            id="responsible_name"
            hint={responsibleNames.length ? "Nomes ativos estão disponíveis como sugestão." : "Cadastre responsáveis recorrentes em Cadastros Gerais."}
            label="Responsável *"
            list="action-responsibles"
            name="responsible_name"
          />
          <Select
            defaultValue={plan?.priority ?? "MEDIUM"}
            error={error("priority")}
            id="priority"
            label="Prioridade *"
            name="priority"
          >
            {ACTION_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {ACTION_PRIORITY_LABELS[item]}
              </option>
            ))}
          </Select>
          <Input
            defaultValue={plan?.due_date}
            error={error("due_date")}
            id="due_date"
            label="Prazo *"
            name="due_date"
            type="date"
          />
          <Input
            defaultValue={plan?.cost ?? ""}
            error={error("cost")}
            id="cost"
            label="Custo"
            min="0"
            name="cost"
            step="0.01"
            type="number"
          />
          <Select
            defaultValue={plan?.status ?? "OPEN"}
            error={error("status")}
            id="status"
            disabled={Boolean(plan)}
            label="Status inicial"
            name="status"
          >
            {ACTION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {ACTION_STATUS_LABELS[item]}
              </option>
            ))}
          </Select>
        </div>
      </Card>
      {state.message ? (
        <p className="text-critical" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit">{plan ? "Salvar alterações" : "Criar ação"}</Button>
    </form>
  );
}
