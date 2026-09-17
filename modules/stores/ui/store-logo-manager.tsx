"use client";

import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";

import {
  removeStoreLogoAction,
  uploadStoreLogoAction,
} from "@/app/(protected)/unidades/[id]/logo-actions";
import { initialStoreLogoActionState } from "@/app/(protected)/unidades/[id]/logo-form-state";
import { Button } from "@/components/ui/button";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { validateStoreLogoFile } from "@/modules/stores/domain/store-logo";

function UploadButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} size="compact" type="submit" variant="primary">
      {pending ? (
        <>
          <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
          Enviando…
        </>
      ) : (
        "Salvar imagem"
      )}
    </Button>
  );
}

function RemoveButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      disabled={pending}
      icon={
        pending ? (
          <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
        ) : (
          <Trash2 aria-hidden="true" className="size-3.5" />
        )
      }
      size="compact"
      type="submit"
      variant="danger"
    >
      {pending ? "Removendo…" : "Remover imagem"}
    </Button>
  );
}

function StoreLogoFallback({ code }: { code: string }) {
  return (
    <span
      aria-label={`Sem imagem para ${code}`}
      className="bg-primary-soft text-primary grid size-20 shrink-0 place-items-center rounded-full text-sm font-bold tracking-wide"
      role="img"
    >
      {code}
    </span>
  );
}

export function StoreLogoManager({
  code,
  logoUrl,
  storeId,
}: {
  code: string;
  logoUrl: string | null;
  storeId: string;
}) {
  const router = useRouter();
  const [clientError, setClientError] = useState<string | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const uploadAction = uploadStoreLogoAction.bind(null, storeId);
  const removeAction = removeStoreLogoAction.bind(null, storeId);
  const [uploadState, uploadFormAction] = useActionState(
    uploadAction,
    initialStoreLogoActionState,
  );
  const [removeState, removeFormAction] = useActionState(
    removeAction,
    initialStoreLogoActionState,
  );

  const success = uploadState.success || removeState.success;
  const message = clientError ?? uploadState.message ?? removeState.message;

  useEffect(() => {
    if (success) {
      router.refresh();
    }
  }, [router, success]);

  return (
    <section aria-labelledby="store-identity-title" className="mt-7">
      <div className="border-line bg-surface rounded-panel flex flex-col gap-5 border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-center gap-4">
          {logoUrl ? (
            <span
              aria-label={`Imagem da unidade ${code}`}
              className="border-line size-20 shrink-0 rounded-full border bg-cover bg-center"
              role="img"
              style={{ backgroundImage: `url("${logoUrl}")` }}
            />
          ) : (
            <StoreLogoFallback code={code} />
          )}
          <div>
            <p className="text-primary text-[10px] font-bold tracking-[0.1em] uppercase">
              Perfil da unidade
            </p>
            <h2
              className="text-ink mt-1 text-base font-bold"
              id="store-identity-title"
            >
              Logo ou foto
            </h2>
            <p className="text-ink-muted mt-1 max-w-lg text-xs leading-5">
              PNG, JPEG ou WebP de até 5 MB. A imagem fica privada e é exibida
              apenas para pessoas autenticadas.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form
            action={uploadFormAction}
            className="flex flex-wrap items-center gap-2"
          >
            <label className="rounded-control border-line bg-surface hover:bg-surface-muted inline-flex min-h-8 cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold">
              <ImagePlus aria-hidden="true" className="size-3.5" />
              {logoUrl ? "Alterar imagem" : "Selecionar imagem"}
              <input
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                name="logo"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) {
                    setClientError(null);
                    return;
                  }
                  const validation = validateStoreLogoFile(file);
                  setClientError(
                    validation.success ? null : validation.message,
                  );
                }}
                type="file"
              />
            </label>
            <UploadButton />
          </form>
          {logoUrl ? (
            <Button
              icon={<Trash2 aria-hidden="true" className="size-3.5" />}
              onClick={() => setRemoveOpen(true)}
              size="compact"
              variant="quiet"
            >
              Remover
            </Button>
          ) : null}
        </div>
      </div>

      {message ? (
        <p
          className={
            success
              ? "text-healthy mt-3 text-xs font-semibold"
              : "text-critical mt-3 text-xs font-semibold"
          }
          role={success ? "status" : "alert"}
        >
          {message}
        </p>
      ) : null}

      <Dialog
        description="A unidade voltará a exibir apenas o código como identificação visual."
        footer={
          <>
            <DialogCloseButton onClick={() => setRemoveOpen(false)} />
            <form action={removeFormAction}>
              <RemoveButton />
            </form>
          </>
        }
        onClose={() => setRemoveOpen(false)}
        open={removeOpen}
        title="Remover imagem da unidade?"
      >
        <p className="text-ink text-sm leading-6">
          Confirme para remover a imagem atual de <strong>{code}</strong>.
        </p>
      </Dialog>
    </section>
  );
}
