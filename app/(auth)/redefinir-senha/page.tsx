import Link from "next/link";
import { redirect } from "next/navigation";

import { ResetPasswordForm } from "@/app/(auth)/redefinir-senha/reset-password-form";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  if (code) redirect(`/auth/callback?code=${encodeURIComponent(code)}&next=%2Fredefinir-senha`);
  return <main className="bg-canvas grid min-h-screen place-items-center p-4 sm:p-6"><section className="rounded-dialog border-line bg-surface shadow-overlay w-full max-w-md border p-6 sm:p-8"><p className="text-accent text-xs font-extrabold tracking-[0.14em] uppercase">NEXO | Rede Rubens</p><h1 className="text-ink mt-3 text-2xl font-semibold tracking-tight">Definir nova senha</h1><p className="text-ink-muted mt-2 text-sm leading-6">Use ao menos 12 caracteres. Recomendamos combinar letras, números e símbolos.</p><div className="mt-7"><ResetPasswordForm /></div><Link className="text-primary mt-5 inline-flex text-xs font-bold hover:underline" href="/login">Voltar para entrar</Link></section></main>;
}
