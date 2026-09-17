import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { createDocumentAction } from "@/app/(protected)/documentos/actions";
import { DocumentForm } from "@/modules/documents/ui/document-form";
import { listDocumentCategories } from "@/services/documents/documents.service";
import { listStores } from "@/services/stores/store.service";

export default async function NewDocumentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, categories, stores] = await Promise.all([
    searchParams,
    listDocumentCategories(),
    listStores(),
  ]);
  const storeId = typeof params.unidade === "string" ? params.unidade : "";
  const context = (
    [
      ["acao", "action"],
      ["auditoria", "audit"],
      ["visita", "visit"],
      ["manutencao", "maintenance"],
    ] as const
  )
    .map(([key, kind]) =>
      typeof params[key] === "string"
        ? { id: params[key] as string, kind }
        : null,
    )
    .filter(Boolean)[0];
  const activeStores = stores.success
    ? stores.stores.filter((store) => store.is_active)
    : [];
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Rede"
        title="Adicionar documento"
        description="Anexe um documento geral ou uma evidência para o contexto operacional selecionado."
      />
      <DocumentForm
        action={createDocumentAction}
        categories={categories.success ? categories.records : []}
        context={context ?? undefined}
        initial={
          storeId && activeStores.some((store) => store.id === storeId)
            ? {
                store_id: storeId,
                title: "",
                description: null,
                document_category_id: null,
                document_date: null,
                expires_on: null,
              }
            : undefined
        }
        stores={activeStores}
      />
    </PageContainer>
  );
}
