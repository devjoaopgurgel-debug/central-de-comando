"use client";

import Link from "next/link";
import { KeyRound, LoaderCircle } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { resetPasswordAction, type ResetPasswordFormState } from "@/app/(auth)/redefinir-senha/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const initialState: ResetPasswordFormState = {};
function SubmitButton() { const { pending } = useFormStatus(); return <Button className="mt-2 w-full" disabled={pending} icon={pending ? <LoaderCircle className="size-4 animate-spin" /> : <KeyRound className="size-4" />} type="submit">{pending ? "Salvando…" : "Salvar nova senha"}</Button>; }
export function ResetPasswordForm() { const [state, action] = useActionState(resetPasswordAction, initialState); if (state.success) return <Alert title="Senha redefinida" tone="healthy">Sua senha foi atualizada. <Link className="font-bold underline" href="/login">Entrar agora</Link></Alert>; return <form action={action} className="grid gap-4" noValidate><Input autoComplete="new-password" error={state.fieldErrors?.password?.[0]} hint="Mínimo de 12 caracteres." id="password" label="Nova senha" name="password" type="password" /><Input autoComplete="new-password" error={state.fieldErrors?.passwordConfirmation?.[0]} id="passwordConfirmation" label="Confirmar nova senha" name="passwordConfirmation" type="password" />{state.message ? <Alert title="Não foi possível redefinir" tone="critical">{state.message}</Alert> : null}<SubmitButton /></form>; }
