"use client";

import { useEffect } from "react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="bg-canvas grid min-h-screen place-items-center px-6">
      <section className="rounded-dialog border-line bg-surface shadow-overlay max-w-lg border p-8 text-center">
        <p className="text-critical text-xs font-bold tracking-[0.14em] uppercase">
          Erro inesperado
        </p>
        <h1 className="text-ink mt-4 text-3xl font-semibold tracking-tight">
          Não foi possível concluir esta operação.
        </h1>
        <p className="text-ink-muted mt-3 text-sm leading-6">
          O erro foi isolado nesta rota. Tente novamente; se persistir, consulte
          os logs do servidor.
        </p>
        <button
          className="rounded-control border-primary bg-primary hover:bg-primary-hover mt-7 border px-5 py-2.5 text-sm font-semibold text-white transition"
          onClick={reset}
          type="button"
        >
          Tentar novamente
        </button>
      </section>
    </main>
  );
}
