import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { ActionForm } from "@/modules/actions/ui/action-form";
import { getActionPlan } from "@/services/actions/action-plans.service";
import { listStores } from "@/services/stores/store.service";
import { activeNames, listActionCategories, listResponsibles } from "@/services/registries/general-registries.service";
export default async function EditAction({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, stores, categories, responsibles] = await Promise.all([
    getActionPlan(id),
    listStores(),
    listActionCategories(),
    listResponsibles(),
  ]);
  if (!result.success && "kind" in result) notFound();
  if (!result.success)
    return (
      <PageContainer>
        <p className="text-critical">{result.message}</p>
      </PageContainer>
    );
  return (
    <PageContainer size="form">
      <Link className="text-primary" href={`/acoes/${id}`}>
        Voltar para ação
      </Link>
      <h1 className="mt-5 text-3xl font-bold">Editar ação</h1>
      <ActionForm
        actionCategories={categories.success ? activeNames(categories.records) : []}
        plan={result.plan}
        responsibleNames={responsibles.success ? activeNames(responsibles.records) : []}
        stores={stores.success ? stores.stores : []}
      />
    </PageContainer>
  );
}
