import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState } from "@/components/ui/error-state";
import { MaintenanceForm } from "@/modules/maintenance/ui/maintenance-form";
import { listMaintenanceTypes } from "@/services/maintenance/maintenance.service";
import {
  activeNames,
  listResponsibles,
} from "@/services/registries/general-registries.service";
import { listStores } from "@/services/stores/store.service";
import { listSuppliers } from "@/services/suppliers/suppliers.service";
export default async function NewMaintenance({
  searchParams,
}: {
  searchParams: Promise<{ unidade?: string }>;
}) {
  const { unidade } = await searchParams;
  const [stores, types, responsibles, suppliers] = await Promise.all([
    listStores(),
    listMaintenanceTypes(),
    listResponsibles(),
    listSuppliers({ status: "active" }),
  ]);
  if (!stores.success || !types.success)
    return (
      <PageContainer>
        <ErrorState
          description="Não foi possível carregar os dados necessários."
          title="Manutenção indisponível"
        />
      </PageContainer>
    );
  const activeStores = stores.stores.filter((store) => store.is_active);
  const defaultStoreId =
    unidade && activeStores.some((store) => store.id === unidade)
      ? unidade
      : undefined;
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Registre uma ocorrência estrutural com prioridade, responsável e prazo quando disponível."
        eyebrow="Operação"
        title="Nova ocorrência"
      />
      {types.records.some((type) => type.is_active) ? (
        <MaintenanceForm
          defaultStoreId={defaultStoreId}
          responsibleNames={
            responsibles.success ? activeNames(responsibles.records) : []
          }
          stores={activeStores}
          suppliers={suppliers.success ? suppliers.items : []}
          types={types.records.filter((type) => type.is_active)}
        />
      ) : (
        <ErrorState
          description="Cadastre e ative um Tipo de Manutenção em Cadastros Gerais antes de registrar uma ocorrência."
          title="Nenhum tipo de manutenção ativo"
        />
      )}
    </PageContainer>
  );
}
