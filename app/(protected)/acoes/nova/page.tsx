import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { ActionForm } from "@/modules/actions/ui/action-form";
import { activeNames, listActionCategories, listResponsibles } from "@/services/registries/general-registries.service";
import { listStores } from "@/services/stores/store.service";
export default async function NewActionPage({
  searchParams,
}: {
  searchParams: Promise<{ unidade?: string }>;
}) {
  const [stores, categories, responsibles] = await Promise.all([
    listStores({ isActive: true }),
    listActionCategories(),
    listResponsibles(),
  ]);
  const unit = (await searchParams).unidade;
  const defaultStoreId =
    stores.success && stores.stores.some((store) => store.id === unit)
      ? unit
      : undefined;
  return (
    <PageContainer size="form">
      <Link className="text-primary" href="/acoes">
        Voltar para ações
      </Link>
      <PageHeader
        description="Registre o problema, o plano, o responsável e o prazo."
        eyebrow="Operação"
        title="Nova ação"
      />
      <ActionForm
        actionCategories={categories.success ? activeNames(categories.records) : []}
        defaultStoreId={defaultStoreId}
        responsibleNames={responsibles.success ? activeNames(responsibles.records) : []}
        stores={stores.success ? stores.stores : []}
      />
    </PageContainer>
  );
}
