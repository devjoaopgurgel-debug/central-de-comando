import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { saveSupplierAction } from "@/app/(protected)/fornecedores/actions";
import { SupplierForm } from "@/modules/suppliers/ui/supplier-form";
import { listSupplierCategories } from "@/services/suppliers/suppliers.service";
export default async function NewSupplier() {
  const c = await listSupplierCategories();
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Rede"
        title="Novo fornecedor"
        description="Cadastre a empresa ou prestador e seu contato operacional."
      />
      <SupplierForm
        action={saveSupplierAction.bind(null, null)}
        categories={c.success ? c.records.filter((x) => x.is_active) : []}
      />
    </PageContainer>
  );
}
