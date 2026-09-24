"use client";

import { KeyRound, LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { changePasswordAction, type PasswordChangeFormState } from "@/app/(protected)/perfil/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const initialState: PasswordChangeFormState = {};
function SubmitButton(){const {pending}=useFormStatus();return <Button disabled={pending} icon={pending?<LoaderCircle className="size-4 animate-spin"/>:<KeyRound className="size-4"/>} type="submit">{pending?"Salvando…":"Alterar senha"}</Button>}
export function ChangePasswordForm(){const [state,action]=useActionState(changePasswordAction,initialState);return <form action={action} className="grid gap-4" noValidate><Input autoComplete="current-password" error={state.fieldErrors?.currentPassword?.[0]} id="currentPassword" label="Senha atual" name="currentPassword" type="password"/><Input autoComplete="new-password" error={state.fieldErrors?.password?.[0]} hint="Mínimo de 12 caracteres." id="password" label="Nova senha" name="password" type="password"/><Input autoComplete="new-password" error={state.fieldErrors?.passwordConfirmation?.[0]} id="passwordConfirmation" label="Confirmar nova senha" name="passwordConfirmation" type="password"/>{state.message?<Alert title="Não foi possível alterar" tone="critical">{state.message}</Alert>:null}{state.success?<Alert title="Senha alterada" tone="healthy">Sua nova senha já está ativa.</Alert>:null}<SubmitButton/></form>}
