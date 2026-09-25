import { Building2, CheckCircle2, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { LoginForm } from "@/app/(auth)/login/login-form";
import { getSupabaseEnvironmentState } from "@/config/environment";
import { getAuthState } from "@/services/auth/supabase-auth.service";

export const metadata: Metadata = { title: "Entrar" };

type LoginPageProps = {
  searchParams: Promise<{ reason?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const environmentState = getSupabaseEnvironmentState();
  const configured = environmentState === "configured";

  if (configured && (await getAuthState()).status === "authenticated") {
    redirect("/");
  }

  const reasonValue = (await searchParams).reason;
  const reason = Array.isArray(reasonValue) ? reasonValue[0] : reasonValue;
  const sessionMessage =
    reason === "session"
      ? "Sua sessão terminou. Entre novamente para continuar."
      : reason === "configuration"
        ? "O acesso está indisponível até a configuração do Supabase ser concluída."
        : reason === "first-access-complete"
          ? "Senha definida com sucesso. Entre para acessar o NEXO."
          : null;

  return (
    <main className="bg-canvas relative grid min-h-screen overflow-hidden lg:grid-cols-[1.08fr_0.92fr]">
      <section className="bg-sidebar relative hidden min-h-screen overflow-hidden px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div
          aria-hidden="true"
          className="absolute -top-40 -left-24 size-[34rem] rounded-full border border-white/7"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-2 size-[24rem] rounded-full border border-white/7"
        />

        <div className="relative flex items-center gap-3">
          <span className="bg-accent grid size-10 place-items-center rounded-lg text-sm font-extrabold">
            RC
          </span>
          <div>
            <p className="text-sm font-bold">NEXO</p>
            <p className="text-sidebar-muted text-[10px]">Rede Rubens</p>
          </div>
        </div>

        <div className="relative max-w-xl pb-12">
          <p className="text-accent-light text-[11px] font-bold tracking-[0.15em] uppercase">
            Central de gestão
          </p>
          <h1 className="mt-5 text-5xl leading-[1.08] font-semibold tracking-[-0.05em] xl:text-6xl">
            Acesse o NEXO.
          </h1>
          <p className="text-sidebar-muted mt-6 max-w-lg text-base leading-7">
            Um ambiente privado para consultar cadastros e sustentar decisões
            com informação organizada.
          </p>

          <div className="mt-10 grid gap-3 text-sm text-white/80 sm:grid-cols-2">
            <p className="flex items-center gap-2">
              <CheckCircle2 className="text-accent-light size-4" />
              Cadastro centralizado de unidades
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="text-accent-light size-4" />
              Acesso interno protegido
            </p>
          </div>
        </div>

        <p className="text-sidebar-subtle text-[10px]">
          Uso interno · Rede Rubens
        </p>
      </section>

      <section className="relative grid min-h-screen place-items-center px-5 py-10 sm:px-10">
        <div className="absolute top-6 left-6 flex items-center gap-2.5 lg:hidden">
          <span className="bg-accent grid size-9 place-items-center rounded-lg text-xs font-extrabold text-white">
            RC
          </span>
          <span className="text-sm font-bold">NEXO | Rede Rubens</span>
        </div>

        <div className="w-full max-w-[410px]">
          <div className="bg-primary-soft text-primary grid size-11 place-items-center rounded-full">
            <Building2 aria-hidden="true" className="size-5" />
          </div>
          <p className="text-accent mt-6 text-[11px] font-bold tracking-[0.13em] uppercase">
            Acesso interno
          </p>
          <h2 className="text-ink mt-2 text-3xl font-semibold tracking-[-0.04em]">
            Bem-vindo.
          </h2>
          <p className="text-ink-muted mt-2 text-sm leading-6">
            Use suas credenciais para acessar as informações da rede.
          </p>

          {sessionMessage ? (
            <p
              className="border-information/30 text-information bg-information-soft mt-6 rounded-md border px-3 py-2.5 text-xs leading-5"
              role="status"
            >
              {sessionMessage}
            </p>
          ) : null}

          <div className="border-line mt-7 border-t pt-7">
            <LoginForm configured={configured} />
          </div>
        </div>
      </section>
    </main>
  );
}
