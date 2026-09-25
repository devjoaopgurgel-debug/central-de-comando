"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useActionState, useEffect, useReducer } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { softDeleteRecordAction } from "@/app/(protected)/historico/delete-actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { deleteDialogReducer } from "@/modules/stores/ui/delete-dialog-state";
import { HISTORY_ENTITY_LABELS, type HistoryEntityType } from "@/modules/history/domain/history";

function Submit() {
  const { pending } = useFormStatus();
  return <Button disabled={pending} icon={pending ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />} size="compact" type="submit" variant="danger">{pending ? "Excluindo…" : "Excluir"}</Button>;
}

export function RecordDeleteDialog({ entityType, id, name, reinforced = false }: { entityType: HistoryEntityType; id: string; name: string; reinforced?: boolean }) {
  const [open, dispatch] = useReducer(deleteDialogReducer, false);
  const [state, action] = useActionState(softDeleteRecordAction.bind(null, entityType, id), {});
  const router = useRouter();
  const label = HISTORY_ENTITY_LABELS[entityType];

  useEffect(() => {
    if (!state.destination) return;
    dispatch("cancel");
    window.sessionStorage.setItem("nexo:deletion-feedback", "Item excluído. Você pode restaurá-lo em Histórico.");
    router.replace(state.destination);
    router.refresh();
  }, [router, state.destination]);

  return <>
    <Button aria-label={`Excluir ${label}: ${name}`} icon={<Trash2 className="size-3.5" />} onClick={() => dispatch("open")} size="compact" variant="danger">Excluir</Button>
    <Dialog open={open} onClose={() => dispatch("cancel")} title={`Excluir ${label.toLowerCase()}?`} description="Este item será removido das telas normais, mas poderá ser restaurado pelo Histórico." footer={<><DialogCloseButton onClick={() => dispatch("cancel")} /><form action={action}><Submit /></form></>}>
      <p className="text-ink text-sm leading-6">Confirme a exclusão de <strong>{name}</strong>.</p>
      {reinforced ? <p className="text-ink-muted mt-3 text-xs leading-5">Os registros relacionados serão preservados. Nenhum dado relacionado será apagado automaticamente.</p> : null}
      {state.message ? <p className="bg-critical-soft text-critical mt-4 border border-red-200 px-3 py-2 text-xs" role="alert">{state.message}</p> : null}
    </Dialog>
  </>;
}
