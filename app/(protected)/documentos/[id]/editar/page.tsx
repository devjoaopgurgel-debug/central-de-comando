import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { updateDocumentAction } from "@/app/(protected)/documentos/actions";
import { DocumentForm } from "@/modules/documents/ui/document-form";
import {
  getDocument,
  listDocumentCategories,
} from "@/services/documents/documents.service";

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, categories] = await Promise.all([
    getDocument(id),
    listDocumentCategories(),
  ]);
  if (!result.success) notFound();
  const item = result.item;
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Documentos"
        title="Editar documento"
        description="Atualize somente as informações cadastrais; o arquivo original é preservado."
      />
      <DocumentForm
        action={updateDocumentAction.bind(null, id)}
        categories={categories.success ? categories.records : []}
        initial={item}
        stores={[item.store]}
      />
    </PageContainer>
  );
}
