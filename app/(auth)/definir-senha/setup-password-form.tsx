"use client";

import { KeyRound, LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  setupPasswordAction,
  type SetupPasswordFormState,
} from "@/app/(auth)/definir-senha/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: SetupPasswordFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      className="mt-2 w-full"
      disabled={pending}
      icon={
        pending ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <KeyRound className="size-4" />
        )
      }
      type="submit"
    >
      {pending ? "Salvando…" : "Definir senha"}
    </Button>
  );
}

export function SetupPasswordForm() {
  const [state, action] = useActionState(setupPasswordAction, initialState);

  return (
    <form action={action} className="grid gap-4" noValidate>
      <Input
        autoComplete="new-password"
        error={state.fieldErrors?.password?.[0]}
        hint="Mínimo de 12 caracteres."
        id="password"
        label="Nova senha"
        name="password"
        type="password"
      />
      <Input
        autoComplete="new-password"
        error={state.fieldErrors?.passwordConfirmation?.[0]}
        id="passwordConfirmation"
        label="Confirmar nova senha"
        name="passwordConfirmation"
        type="password"
      />
      {state.message ? (
        <Alert title="Não foi possível definir a senha" tone="critical">
          {state.message}
        </Alert>
      ) : null}
      <SubmitButton />
    </form>
  );
}
