"use client";

import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/app/(auth)/login/actions";
import { initialLoginFormState } from "@/app/(auth)/login/login-form-state";

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      className="mt-1 w-full"
      disabled={disabled || pending}
      icon={
        pending ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <ArrowRight aria-hidden="true" className="size-4" />
        )
      }
      type="submit"
    >
      {pending ? "Entrando…" : "Entrar"}
    </Button>
  );
}

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useActionState(
    loginAction,
    initialLoginFormState,
  );

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <Input
        autoCapitalize="none"
        autoComplete="email"
        disabled={!configured}
        error={state.fieldErrors?.email?.[0]}
        id="email"
        label="Email"
        name="email"
        placeholder="seu@email.com"
        spellCheck={false}
        type="email"
      />
      <Input
        autoComplete="current-password"
        disabled={!configured}
        error={state.fieldErrors?.password?.[0]}
        id="password"
        label="Senha"
        name="password"
        placeholder="Digite sua senha"
        type="password"
      />

      {state.message ? (
        <div
          className="rounded-control border-critical/30 bg-critical-soft text-critical-ink px-3 py-2.5 text-xs leading-5"
          role="alert"
        >
          {state.message}
        </div>
      ) : null}

      {!configured ? (
        <div
          className="rounded-control border-attention/30 bg-attention-soft text-attention-ink px-3 py-2.5 text-xs leading-5"
          role="status"
        >
          Configure as variáveis do Supabase no servidor para habilitar o
          acesso.
        </div>
      ) : null}

      <SubmitButton disabled={!configured} />

      <Link className="text-primary -mt-1 text-center text-xs font-bold hover:underline" href="/esqueci-senha">
        Esqueci minha senha
      </Link>

      <p className="text-ink-muted flex items-center justify-center gap-1.5 text-center text-[11px]">
        <LockKeyhole aria-hidden="true" className="size-3" />
        Sessão protegida e gerenciada pelo Supabase
      </p>
    </form>
  );
}
