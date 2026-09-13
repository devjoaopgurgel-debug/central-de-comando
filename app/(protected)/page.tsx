import { ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
      <PageHeader
        description="Acesse o cadastro centralizado da rede. Novos módulos serão incluídos somente quando houver dados e fluxos reais para sustentá-los."
        eyebrow="Central de Comando"
        title="Visão geral"
      />

      <Card className="mt-7 overflow-hidden">
        <Link
          className="group flex items-center gap-4 p-5 transition-colors hover:bg-white sm:p-6"
          href="/unidades"
        >
          <span className="bg-primary-soft text-primary grid size-11 shrink-0 place-items-center rounded-full">
            <Building2 aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="text-ink block text-sm font-bold">
              Cadastro de unidades
            </span>
            <span className="text-ink-muted mt-1 block text-xs leading-5">
              Consulte, cadastre, edite e organize as unidades da rede.
            </span>
          </span>
          <ArrowRight
            aria-hidden="true"
            className="text-ink-muted group-hover:text-primary size-4 shrink-0 transition-colors"
          />
        </Link>
      </Card>
    </main>
  );
}
