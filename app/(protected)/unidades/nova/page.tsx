import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/ui/page-header";
import { StoreForm } from "@/modules/stores/ui/store-form";
import { suggestNextStoreCode } from "@/services/stores/store.service";

export const metadata: Metadata = { title: "Nova unidade" };

export default async function NewUnitPage() {
  const suggestedCode = await suggestNextStoreCode();

  return (
    <main className="mx-auto w-full max-w-[980px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
      <Link
        className="text-primary mb-5 inline-flex items-center gap-1.5 text-xs font-bold"
        href="/unidades"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Voltar para unidades
      </Link>

      <PageHeader
        description="Cadastre uma unidade usando os campos disponíveis no cadastro mestre."
        eyebrow="Gestão cadastral"
        title="Nova unidade"
      />

      <StoreForm mode="create" suggestedCode={suggestedCode} />
    </main>
  );
}
