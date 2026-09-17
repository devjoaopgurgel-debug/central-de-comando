import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { FieldVisitForm } from "@/modules/visits/ui/field-visit-form";
import { activeNames, listResponsibles } from "@/services/registries/general-registries.service";
import { listStores } from "@/services/stores/store.service";
import { listVisitTypes } from "@/services/visits/field-visits.service";

export default async function NewVisitPage({ searchParams }: { searchParams: Promise<{ unidade?: string }> }) {
  const { unidade } = await searchParams;
  const [stores, types, responsibles] = await Promise.all([listStores(), listVisitTypes(), listResponsibles()]);
  if (!stores.success) return <PageContainer><ErrorState description={stores.message} title="Unidades indisponíveis" /></PageContainer>;
  const validStoreId = unidade && stores.stores.some((store) => store.id === unidade) ? unidade : undefined;
  return <PageContainer size="wide"><PageHeader description="Registre uma ida à unidade com contexto, responsável e horário previsto." eyebrow="Operação" title="Agendar visita" />
    {types.success && types.records.some((type) => type.is_active) ? <FieldVisitForm defaultStoreId={validStoreId} responsibleNames={responsibles.success ? activeNames(responsibles.records) : []} stores={stores.stores} visitTypes={types.records.filter((type) => type.is_active)} /> : <ErrorState description="Cadastre e ative ao menos um tipo de visita em Cadastros Gerais antes de agendar." title="Nenhum tipo de visita ativo" />}
  </PageContainer>;
}
