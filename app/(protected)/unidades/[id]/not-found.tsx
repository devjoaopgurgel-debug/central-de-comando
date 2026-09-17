import { Building2 } from "lucide-react";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";

export default function UnitNotFound() {
  return (
    <PageContainer
      className="grid min-h-[calc(100vh-60px)] place-items-center py-10"
      size="wide"
    >
      <section className="rounded-dialog border-line bg-surface shadow-low w-full max-w-lg border p-8 text-center">
        <span className="bg-primary-soft text-primary mx-auto grid size-11 place-items-center rounded-full">
          <Building2 aria-hidden="true" className="size-5" />
        </span>
        <p className="text-primary mt-5 font-mono text-xs">404</p>
        <h1 className="text-ink mt-2 text-2xl font-semibold tracking-tight">
          Unidade não encontrada
        </h1>
        <p className="text-ink-muted mt-2 text-sm leading-6">
          O registro pode não existir ou o endereço informado é inválido.
        </p>
        <Link
          className="rounded-control border-primary bg-primary hover:bg-primary-hover mt-6 inline-flex min-h-10 items-center px-4 text-sm font-semibold text-white transition-colors"
          href="/unidades"
        >
          Voltar para unidades
        </Link>
      </section>
    </PageContainer>
  );
}
