import Link from "next/link";
import type { ReactNode } from "react";

import { SetupPasswordForm } from "@/app/(auth)/definir-senha/setup-password-form";
import { Alert } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/server";
import {
  parseFirstAccessFailureReason,
  type FirstAccessFailureReason,
} from "@/modules/auth/domain/first-access";

type SetupPasswordPageProps = {
  searchParams: Promise<{ reason?: string | string[] }>;
};

const failureContent: Record<
  FirstAccessFailureReason,
  { description: string; title: string }
> = {
  completed: {
    description:
      "Este primeiro acesso já foi concluído. Entre com seu e-mail e senha. Se não lembrar a senha, use a recuperação de acesso.",
    title: "Primeiro acesso já concluído",
  },
  expired: {
    description:
      "Este link de primeiro acesso expirou. Solicite um novo link ao administrador.",
    title: "Link expirado",
  },
  finalization: {
    description:
      "Sua senha foi salva, mas não foi possível encerrar a sessão de primeiro acesso. Feche esta janela e entre em contato com o administrador antes de tentar novamente.",
    title: "Não foi possível finalizar o acesso",
  },
  invalid: {
    description:
      "Este link de primeiro acesso é inválido ou já foi utilizado. Solicite um novo link ao administrador.",
    title: "Link inválido",
  },
  unexpected: {
    description:
      "Não foi possível validar seu primeiro acesso agora. Tente novamente mais tarde ou peça ajuda ao administrador.",
    title: "Não foi possível validar o link",
  },
};

function SetupPasswordShell({ children }: { children: ReactNode }) {
  return (
    <main className="bg-canvas grid min-h-screen place-items-center p-4 sm:p-6">
      <section className="rounded-dialog border-line bg-surface shadow-overlay w-full max-w-md border p-6 sm:p-8">
        <p className="text-accent text-xs font-extrabold tracking-[0.14em] uppercase">
          NEXO | Rede Rubens
        </p>
        {children}
        <Link
          className="text-primary mt-5 inline-flex text-xs font-bold hover:underline"
          href="/login"
        >
          Voltar para entrar
        </Link>
      </section>
    </main>
  );
}

function FailureState({ reason }: { reason: FirstAccessFailureReason }) {
  const content = failureContent[reason];

  return (
    <SetupPasswordShell>
      <h1 className="text-ink mt-3 text-2xl font-semibold tracking-tight">
        Defina sua senha
      </h1>
      <div className="mt-6">
        <Alert
          title={content.title}
          tone={
            reason === "unexpected" || reason === "finalization"
              ? "critical"
              : "attention"
          }
        >
          {content.description}
        </Alert>
      </div>
    </SetupPasswordShell>
  );
}

async function getSessionFailureReason(): Promise<FirstAccessFailureReason | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return "invalid";

    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("password_initialized_at, role, user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "USER") {
      return "unexpected";
    }

    return profile.password_initialized_at ? "completed" : null;
  } catch {
    return "unexpected";
  }
}

export default async function SetupPasswordPage({
  searchParams,
}: SetupPasswordPageProps) {
  const reason = parseFirstAccessFailureReason((await searchParams).reason);
  if (reason) return <FailureState reason={reason} />;

  const sessionFailureReason = await getSessionFailureReason();
  if (sessionFailureReason) {
    return <FailureState reason={sessionFailureReason} />;
  }

  return (
    <SetupPasswordShell>
      <h1 className="text-ink mt-3 text-2xl font-semibold tracking-tight">
        Defina sua senha
      </h1>
      <p className="text-ink-muted mt-2 text-sm leading-6">
        Link validado. Use ao menos 12 caracteres e confirme sua nova senha.
      </p>
      <div className="mt-7">
        <SetupPasswordForm />
      </div>
    </SetupPasswordShell>
  );
}
