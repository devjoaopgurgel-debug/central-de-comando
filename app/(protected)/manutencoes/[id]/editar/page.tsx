import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { MaintenanceForm } from "@/modules/maintenance/ui/maintenance-form";
import {
  getMaintenance,
  listMaintenanceTypes,
} from "@/services/maintenance/maintenance.service";
import { listStores } from "@/services/stores/store.service";
import {
  activeNames,
  listResponsibles,
} from "@/services/registries/general-registries.service";
import { listSuppliers } from "@/services/suppliers/suppliers.service";
export default async function EditMaintenance({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, stores, types, responsibles, suppliers] = await Promise.all([
    getMaintenance(id),
    listStores(),
    listMaintenanceTypes(),
    listResponsibles(),
    listSuppliers({ status: "all" }),
  ]);
  if (!result.success && "kind" in result) notFound();
  if (!result.success || !stores.success || !types.success)
    return (
      <PageContainer>
        <ErrorState
          description="Não foi possível carregar a ocorrência."
          title="Manutenção indisponível"
        />
      </PageContainer>
    );
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Atualize o planejamento sem apagar o histórico de manutenção."
        eyebrow="Operação"
        title="Editar ocorrência"
      />
      <MaintenanceForm
        item={result.item}
        responsibleNames={
          responsibles.success ? activeNames(responsibles.records) : []
        }
        stores={stores.stores}
        suppliers={
          suppliers.success
            ? suppliers.items.filter(
                (supplier) =>
                  supplier.is_active || supplier.id === result.item.supplier_id,
              )
            : []
        }
        types={types.records}
      />
    </PageContainer>
  );
}
