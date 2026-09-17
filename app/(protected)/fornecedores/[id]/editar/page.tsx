import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { saveSupplierAction } from "@/app/(protected)/fornecedores/actions";
import { SupplierForm } from "@/modules/suppliers/ui/supplier-form";
import {
  getSupplier,
  listSupplierCategories,
} from "@/services/suppliers/suppliers.service";
export default async function EditSupplier({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [r, c] = await Promise.all([getSupplier(id), listSupplierCategories()]);
  if (!r.success) notFound();
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Rede"
        title="Editar fornecedor"
        description="Atualize os dados cadastrais e de contato."
      />
      <SupplierForm
        action={saveSupplierAction.bind(null, id)}
        item={r.item}
        categories={c.success ? c.records : []}
      />
    </PageContainer>
  );
}
