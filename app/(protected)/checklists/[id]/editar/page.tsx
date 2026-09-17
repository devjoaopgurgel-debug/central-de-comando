import { notFound } from "next/navigation";
import { ChecklistForm } from "@/modules/audits/ui/checklist-form";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { updateChecklistAction } from "@/app/(protected)/checklists/actions";
import { getChecklistTemplate } from "@/services/audits/audits.service";
import { activeNames, listChecklistCategories } from "@/services/registries/general-registries.service";
export default async function EditChecklistPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getChecklistTemplate(id);
  const categories = await listChecklistCategories();
  if (!result.success) notFound();
  const template = result.template;
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Atualize a estrutura do checklist para as próximas auditorias. Auditorias já abertas preservam seu snapshot."
        eyebrow="Operação"
        title="Editar checklist"
      />
      <ChecklistForm
        action={updateChecklistAction.bind(null, id)}
        categories={categories.success ? activeNames(categories.records) : []}
        initial={template.items.map((item) => ({
          description: item.description ?? "",
          id: item.id,
          is_required: item.is_required,
          title: item.title,
        }))}
        values={{
          category: template.category ?? "",
          description: template.description ?? "",
          name: template.name,
        }}
      />
    </PageContainer>
  );
}
