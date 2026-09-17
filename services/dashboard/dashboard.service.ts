import "server-only";

import { getCommercialAnalytics } from "@/services/commercial/commercial-analytics.service";
import { listDataImports } from "@/services/commercial/data-imports.service";
import { listActionPlans } from "@/services/actions/action-plans.service";
import { listAudits } from "@/services/audits/audits.service";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { listStores } from "@/services/stores/store.service";
import { listFieldVisits } from "@/services/visits/field-visits.service";
import { listMaintenance } from "@/services/maintenance/maintenance.service";
import { listDocuments } from "@/services/documents/documents.service";

export async function getDashboardData(
  filters: Parameters<typeof getCommercialAnalytics>[0],
) {
  const [
    analytics,
    stores,
    imports,
    actions,
    audits,
    visits,
    maintenance,
    documents,
  ] = await Promise.all([
    getCommercialAnalytics(filters),
    listStores(),
    listDataImports({ limit: 5 }),
    listActionPlans({ today: operationalDate() }),
    listAudits(),
    listFieldVisits(),
    listMaintenance(),
    listDocuments({ status: "active" }),
  ]);

  return {
    actions,
    analytics,
    audits,
    imports,
    stores,
    visits,
    maintenance,
    documents,
  };
}
