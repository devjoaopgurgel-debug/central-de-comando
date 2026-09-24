"use client";

import { AtSign, LoaderCircle } from "lucide-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";

import { changeOwnEmailAction, type EmailChangeFormState } from "@/app/(protected)/perfil/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const initialState: EmailChangeFormState = {};

function ConfirmButton() {
  const { pending } = useFormStatus();

  return (
    <Button disabled={pending} icon={pending ? <LoaderCircle className="size-4 animate-spin" /> : <AtSign className="size-4" />} type="submit">
      {pending ? "Solicitando…" : "Confirmar alteração"}
    </Button>
  );
}

export function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [state, action] = useActionState(changeOwnEmailAction, initialState);
  const [newEmail, setNewEmail] = useState("");
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const displayedEmail = state.success && !state.confirmationRequired ? (state.currentEmail ?? currentEmail) : currentEmail;

  return (
    <>
      <p className="text-ink-muted text-xs font-semibold">E-mail atual</p>
      <p className="text-ink mt-1 break-all text-sm">{displayedEmail}</p>
      <form
        className="mt-5 grid gap-4"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (event.currentTarget.reportValidity()) setConfirmationOpen(true);
        }}
      >
        <Input
          autoCapitalize="none"
          autoComplete="email"
          error={state.fieldErrors?.email?.[0]}
          id="newEmail"
          label="Novo e-mail"
          name="newEmail"
          onChange={(event) => setNewEmail(event.target.value)}
          required
          type="email"
          value={newEmail}
        />
        <Button icon={<AtSign className="size-4" />} type="submit">Alterar e-mail</Button>
      </form>
      {state.message ? <div className="mt-4"><Alert title="Não foi possível alterar o e-mail" tone="critical">{state.message}</Alert></div> : null}
      {state.success && state.confirmationRequired ? <div className="mt-4"><Alert title="Solicitação enviada" tone="healthy">Confirme a alteração pelo e-mail para concluir a troca. Seu login atual continua válido até a confirmação.</Alert></div> : null}
      {state.success && !state.confirmationRequired ? <div className="mt-4"><Alert title="E-mail alterado" tone="healthy">Seu novo e-mail de acesso já está ativo.</Alert></div> : null}
      <Dialog
        description="Seu usuário, permissões, histórico e dados permanecerão os mesmos."
        footer={<><DialogCloseButton onClick={() => setConfirmationOpen(false)} /><form action={action}><input name="email" type="hidden" value={newEmail} /><ConfirmButton /></form></>}
        onClose={() => setConfirmationOpen(false)}
        open={confirmationOpen && !state.success}
        title="Confirmar alteração de e-mail"
      >
        <p className="text-ink text-sm leading-6">Vamos solicitar a alteração do e-mail de acesso para <strong className="break-all">{newEmail}</strong>.</p>
        <p className="text-ink-muted mt-3 text-xs leading-5">Se a confirmação por e-mail estiver ativa no Supabase, a troca só será concluída depois que você confirmar o link recebido.</p>
      </Dialog>
    </>
  );
}
