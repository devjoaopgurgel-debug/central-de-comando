"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useActionState, useReducer } from "react";
import { useFormStatus } from "react-dom";

import { deleteStoreAction } from "@/app/(protected)/unidades/actions";
import { initialDeleteStoreState } from "@/app/(protected)/unidades/store-form-state";
import { Button } from "@/components/ui/button";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { deleteDialogReducer } from "@/modules/stores/ui/delete-dialog-state";

function DeleteSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      disabled={pending}
      icon={
        pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Trash2 aria-hidden="true" className="size-4" />
        )
      }
      size="compact"
      type="submit"
      variant="danger"
    >
      {pending ? "Excluindo…" : "Excluir unidade"}
    </Button>
  );
}

export function DeleteStoreDialog({
  storeCode,
  storeId,
  storeName,
}: {
  storeCode: string;
  storeId: string;
  storeName: string;
}) {
  const [open, dispatch] = useReducer(deleteDialogReducer, false);
  const deleteAction = deleteStoreAction.bind(null, storeId);
  const [state, formAction] = useActionState(
    deleteAction,
    initialDeleteStoreState,
  );

  return (
    <>
      <Button
        aria-label={`Excluir ${storeCode} — ${storeName}`}
        icon={<Trash2 aria-hidden="true" className="size-3.5" />}
        onClick={() => dispatch("open")}
        size="compact"
        variant="danger"
      >
        Excluir
      </Button>

      <Dialog
        description="Esta ação é irreversível. O registro será removido permanentemente."
        footer={
          <>
            <DialogCloseButton onClick={() => dispatch("cancel")} />
            <form action={formAction}>
              <DeleteSubmitButton />
            </form>
          </>
        }
        onClose={() => dispatch("cancel")}
        open={open}
        title="Excluir unidade?"
      >
        <p className="text-ink text-sm leading-6">
          Confirme a exclusão de <strong>{storeCode}</strong> — {storeName}.
        </p>
        {state.message ? (
          <p
            className="border-critical/30 text-critical bg-critical-soft mt-4 rounded-md border px-3 py-2.5 text-xs leading-5"
            role="alert"
          >
            {state.message}
          </p>
        ) : null}
      </Dialog>
    </>
  );
}
