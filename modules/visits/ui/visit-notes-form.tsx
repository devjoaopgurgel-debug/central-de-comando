"use client";

import { useActionState } from "react";

import { saveVisitNotesAction } from "@/app/(protected)/visitas/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { FieldVisit } from "@/modules/visits/domain/field-visit";

const initial = {} as { fieldErrors?: Record<string, string[]>; message?: string };

export function VisitNotesForm({ visit }: { visit: FieldVisit }) {
  const [state, action] = useActionState(saveVisitNotesAction.bind(null, visit.id), initial);
  return (
    <Card className="p-5 sm:p-6">
      <form action={action} className="grid gap-4">
        <div>
          <h2 className="text-base font-bold">Registro de campo</h2>
          <p className="text-ink-muted mt-1 text-xs leading-5">Registre achados e próximos passos quando fizer sentido. Nenhum texto é obrigatório para concluir.</p>
        </div>
        <Textarea defaultValue={visit.notes ?? ""} id="notes" label="Observações" name="notes" rows={3} />
        <Textarea defaultValue={visit.findings ?? ""} id="findings" label="O que foi encontrado" name="findings" rows={4} />
        <Textarea defaultValue={visit.next_steps ?? ""} id="next_steps" label="Próximos passos" name="next_steps" rows={4} />
        {state.message ? <p className={state.message === "Registros da visita salvos." ? "text-healthy text-sm" : "text-critical text-sm"} role="status">{state.message}</p> : null}
        <div><Button type="submit" variant="secondary">Salvar registros</Button></div>
      </form>
    </Card>
  );
}
