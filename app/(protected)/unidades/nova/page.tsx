import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { StoreForm } from "@/modules/stores/ui/store-form";
import {
  listActiveStorePropertyTypes,
  listActiveStoreUnitTypes,
} from "@/services/registries/general-registries.service";
import { suggestNextStoreCode } from "@/services/stores/store.service";

export const metadata: Metadata = { title: "Nova unidade" };

export default async function NewUnitPage() {
  const [suggestedCode, unitTypes, propertyTypes] = await Promise.all([
    suggestNextStoreCode(),
    listActiveStoreUnitTypes(),
    listActiveStorePropertyTypes(),
  ]);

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

      <StoreForm
        mode="create"
        propertyTypes={propertyTypes.success ? propertyTypes.records : []}
        suggestedCode={suggestedCode}
        unitTypes={unitTypes.success ? unitTypes.records : []}
      />
    </PageContainer>
  );
}
