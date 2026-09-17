import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { StoreForm } from "@/modules/stores/ui/store-form";
import { suggestNextStoreCode } from "@/services/stores/store.service";

export const metadata: Metadata = { title: "Nova unidade" };

export default async function NewUnitPage() {
  const suggestedCode = await suggestNextStoreCode();

  return (
    <PageContainer size="form">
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
    </PageContainer>
  );
}
