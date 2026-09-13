"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

type DialogProps = {
  children: ReactNode;
  description?: string;
  footer?: ReactNode;
  onClose: () => void;
  open: boolean;
  title: string;
};

export function Dialog({
  children,
  description,
  footer,
  onClose,
  open,
  title,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      aria-describedby={description ? descriptionId : undefined}
      aria-labelledby={titleId}
      className="rounded-dialog border-line bg-surface text-ink shadow-overlay m-auto w-[calc(100%-2rem)] max-w-lg border p-0 backdrop:bg-[#202522]/55"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      ref={dialogRef}
    >
      <header className="border-line flex items-start justify-between gap-5 border-b px-5 py-4">
        <div>
          <h2 className="text-base font-bold" id={titleId}>
            {title}
          </h2>
          {description ? (
            <p
              className="text-ink-muted mt-1 text-xs leading-5"
              id={descriptionId}
            >
              {description}
            </p>
          ) : null}
        </div>
        <button
          aria-label="Fechar diálogo"
          className="rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink grid size-8 shrink-0 place-items-center"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>
      <div className="px-5 py-5">{children}</div>
      {footer ? (
        <footer className="border-line flex justify-end gap-2 border-t bg-[#f5f2ec] px-5 py-3.5">
          {footer}
        </footer>
      ) : null}
    </dialog>
  );
}

export function DialogCloseButton({ onClick }: { onClick: () => void }) {
  return (
    <Button onClick={onClick} variant="secondary">
      Cancelar
    </Button>
  );
}
