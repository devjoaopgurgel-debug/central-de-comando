import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { createChecklistAction } from "@/app/(protected)/checklists/actions";
import { ChecklistForm } from "@/modules/audits/ui/checklist-form";
import { activeNames, listChecklistCategories } from "@/services/registries/general-registries.service";
export default async function NewChecklistPage() {
  const categories = await listChecklistCategories();
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Defina os itens que serão copiados para cada auditoria iniciada."
        eyebrow="Operação"
        title="Novo checklist"
      />
      <ChecklistForm action={createChecklistAction} categories={categories.success ? activeNames(categories.records) : []} />
    </PageContainer>
  );
}
