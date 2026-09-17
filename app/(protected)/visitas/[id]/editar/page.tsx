import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { FieldVisitForm } from "@/modules/visits/ui/field-visit-form";
import { activeNames, listResponsibles } from "@/services/registries/general-registries.service";
import { listStores } from "@/services/stores/store.service";
import { getFieldVisit, listVisitTypes } from "@/services/visits/field-visits.service";

export default async function EditVisitPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [result, stores, types, responsibles] = await Promise.all([getFieldVisit(id), listStores(), listVisitTypes(), listResponsibles()]);
  if (!result.success && "kind" in result) notFound();
  if (!result.success || !stores.success || !types.success) return <PageContainer><ErrorState description="Não foi possível carregar os dados da visita." title="Visita indisponível" /></PageContainer>;
  const typeOptions = types.records.some((type) => type.id === result.visit.visit_type_id) ? types.records : [...types.records, { created_at: "", id: result.visit.visit_type_id, is_active: false, name: result.visit.visit_type_name_snapshot, updated_at: "" }];
  return <PageContainer size="wide"><PageHeader description="Atualize o planejamento sem perder os registros históricos da visita." eyebrow="Operação" title="Editar visita" /><FieldVisitForm responsibleNames={responsibles.success ? activeNames(responsibles.records) : []} stores={stores.stores} visit={result.visit} visitTypes={typeOptions} /></PageContainer>;
}
