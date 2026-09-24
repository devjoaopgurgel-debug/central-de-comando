import Link from "next/link";

import { PasswordRecoveryForm } from "@/app/(auth)/esqueci-senha/password-recovery-form";

export default function ForgotPasswordPage() {
  return (
    <main className="bg-canvas grid min-h-screen place-items-center p-4 sm:p-6">
      <section className="rounded-dialog border-line bg-surface shadow-overlay w-full max-w-md border p-6 sm:p-8">
        <p className="text-accent text-xs font-extrabold tracking-[0.14em] uppercase">NEXO | Rede Rubens</p>
        <h1 className="text-ink mt-3 text-2xl font-semibold tracking-tight">Recuperar senha</h1>
        <p className="text-ink-muted mt-2 text-sm leading-6">Informe seu e-mail para receber as instruções de acesso.</p>
        <div className="mt-7"><PasswordRecoveryForm /></div>
        <Link className="text-primary mt-5 inline-flex text-xs font-bold hover:underline" href="/login">Voltar para entrar</Link>
      </section>
    </main>
  );
}
