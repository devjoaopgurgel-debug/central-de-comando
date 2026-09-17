"use client";

import { useActionState } from "react";

import { saveFieldVisitAction } from "@/app/(protected)/visitas/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Store } from "@/modules/stores/domain/store";
import type { FieldVisit, VisitType } from "@/modules/visits/domain/field-visit";

const initial = {} as { fieldErrors?: Record<string, string[]>; message?: string };

function localParts(value?: string | null) {
  if (!value) return { date: "", time: "" };
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit", hour: "2-digit", hour12: false, minute: "2-digit", month: "2-digit", timeZone: "America/Fortaleza", year: "numeric",
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return { date: `${part("year")}-${part("month")}-${part("day")}`, time: `${part("hour")}:${part("minute")}` };
}

export function FieldVisitForm({
  defaultStoreId,
  responsibleNames,
  stores,
  visit,
  visitTypes,
}: {
  defaultStoreId?: string;
  responsibleNames: readonly string[];
  stores: Store[];
  visit?: FieldVisit;
  visitTypes: VisitType[];
}) {
  const [state, action] = useActionState(saveFieldVisitAction.bind(null, visit?.id ?? null), initial);
  const start = localParts(visit?.scheduled_start_at);
  const end = localParts(visit?.scheduled_end_at);
  const error = (name: string) => state.fieldErrors?.[name]?.[0];
  return (
    <form action={action} className="mt-7 grid gap-5" noValidate>
      <input name="status" type="hidden" value="SCHEDULED" />
      <datalist id="visit-responsibles">
        {responsibleNames.map((name) => <option key={name} value={name} />)}
      </datalist>
      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Quando e onde</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">Defina a unidade e o horário previsto para a visita de campo.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select defaultValue={visit?.store_id ?? defaultStoreId ?? ""} error={error("store_id")} id="store_id" label="Unidade *" name="store_id">
            <option value="">Selecione</option>
            {stores.map((store) => <option key={store.id} value={store.id}>{store.code} · {store.name}</option>)}
          </Select>
          <Input defaultValue={start.date} error={error("scheduled_start_at")} id="scheduled_date" label="Data *" name="scheduled_date" required type="date" />
          <Input defaultValue={start.time} error={error("scheduled_start_at")} id="scheduled_time" label="Hora inicial *" name="scheduled_time" required type="time" />
          <Input defaultValue={end.time} error={error("scheduled_end_at")} id="scheduled_end_time" label="Hora final prevista" name="scheduled_end_time" type="time" />
        </div>
      </Card>
      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Sobre a visita</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">Registre o motivo da ida à unidade e quem ficará responsável pelo acompanhamento.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select defaultValue={visit?.visit_type_id ?? ""} error={error("visit_type_id")} id="visit_type_id" label="Tipo de visita *" name="visit_type_id">
            <option value="">Selecione</option>
            {visitTypes.map((type) => <option key={type.id} value={type.id}>{type.name}{type.is_active ? "" : " (inativo)"}</option>)}
          </Select>
          <Input defaultValue={visit?.responsible_name} error={error("responsible_name")} hint={responsibleNames.length ? "Responsáveis ativos aparecem como sugestão." : "Cadastre responsáveis recorrentes em Cadastros Gerais."} id="responsible_name" label="Responsável *" list="visit-responsibles" name="responsible_name" />
          <div className="sm:col-span-2"><Textarea defaultValue={visit?.objective} error={error("objective")} id="objective" label="Objetivo *" name="objective" rows={3} /></div>
        </div>
      </Card>
      <Card className="p-5 sm:p-6">
        <div className="border-line mb-5 border-b pb-4">
          <h2 className="text-base font-bold">Informações adicionais</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">Observações são opcionais e podem ser complementadas no detalhe da visita.</p>
        </div>
        <Textarea defaultValue={visit?.notes ?? ""} error={error("notes")} id="notes" label="Observações" name="notes" rows={4} />
      </Card>
      {state.message ? <p className="text-critical text-sm" role="alert">{state.message}</p> : null}
      <Button type="submit">{visit ? "Salvar alterações" : "Agendar visita"}</Button>
    </form>
  );
}
