"use client";

import { LoaderCircle, Send } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { requestPasswordRecoveryAction, type PasswordRecoveryFormState } from "@/app/(auth)/esqueci-senha/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: PasswordRecoveryFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return <Button className="mt-2 w-full" disabled={pending} icon={pending ? <LoaderCircle className="size-4 animate-spin" /> : <Send className="size-4" />} type="submit">{pending ? "Enviando…" : "Enviar link de recuperação"}</Button>;
}

export function PasswordRecoveryForm() {
  const [state, action] = useActionState(requestPasswordRecoveryAction, initialState);
  if (state.sent) return <Alert title="Confira seu e-mail" tone="healthy">Se existir uma conta com este e-mail, enviaremos as instruções para redefinir a senha.</Alert>;
  return <form action={action} className="grid gap-4" noValidate><Input autoCapitalize="none" autoComplete="email" error={state.fieldErrors?.email?.[0]} id="email" label="Email" name="email" placeholder="seu@email.com" type="email" /><SubmitButton /></form>;
}
