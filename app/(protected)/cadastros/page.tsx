import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import {
  createCategoryAction,
  createResponsibleAction,
  setCategoryStatusAction,
  setResponsibleStatusAction,
  updateCategoryAction,
  updateResponsibleAction,
} from "@/app/(protected)/cadastros/actions";
import { GeneralRegistries } from "@/modules/registries/ui/general-registries";
import {
  listActionCategories,
  listChecklistCategories,
  listResponsibles,
  listStorePropertyTypes,
  listStoreUnitTypes,
} from "@/services/registries/general-registries.service";
import { listVisitTypes } from "@/services/visits/field-visits.service";
import { listMaintenanceTypes } from "@/services/maintenance/maintenance.service";
import { listDocumentCategories } from "@/services/documents/documents.service";
import { listSupplierCategories } from "@/services/suppliers/suppliers.service";

export default async function GeneralRegistriesPage() {
  const [
    actions,
    checklists,
    responsibles,
    visitTypes,
    maintenanceTypes,
    documentCategories,
    supplierCategories,
    storeUnitTypes,
    storePropertyTypes,
  ] = await Promise.all([
    listActionCategories(),
    listChecklistCategories(),
    listResponsibles(),
    listVisitTypes(),
    listMaintenanceTypes(),
    listDocumentCategories(),
    listSupplierCategories(),
    listStoreUnitTypes(),
    listStorePropertyTypes(),
  ]);
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Mantenha categorias e responsáveis consistentes para reaproveitá-los em toda a operação."
        eyebrow="Rede"
        title="Cadastros Gerais"
      />
      <GeneralRegistries
        actionCategories={actions.success ? actions.records : []}
        checklistCategories={checklists.success ? checklists.records : []}
        createCategory={createCategoryAction}
        createResponsible={createResponsibleAction}
        setCategoryStatus={setCategoryStatusAction}
        setResponsibleStatus={setResponsibleStatusAction}
        responsibles={responsibles.success ? responsibles.records : []}
        updateCategory={updateCategoryAction}
        updateResponsible={updateResponsibleAction}
        visitTypes={visitTypes.success ? visitTypes.records : []}
        maintenanceTypes={
          maintenanceTypes.success ? maintenanceTypes.records : []
        }
        documentCategories={
          documentCategories.success ? documentCategories.records : []
        }
        supplierCategories={
          supplierCategories.success ? supplierCategories.records : []
        }
        storePropertyTypes={
          storePropertyTypes.success ? storePropertyTypes.records : []
        }
        storeUnitTypes={
          storeUnitTypes.success ? storeUnitTypes.records : []
        }
      />
    </PageContainer>
  );
}
