import {
  aggregateMetrics,
  buildRanking,
  groupDaily,
  type AnalyticsMetric,
  type AnalyticsSummary,
  type RankingRow,
} from "@/modules/commercial/analytics/commercial-analytics";
import type { DataImport } from "@/modules/commercial/domain/data-import";
import type { Store } from "@/modules/stores/domain/store";
import { isOverdue } from "@/modules/actions/domain/action-plan";
import type { PlanWithStore } from "@/services/actions/action-plans.service";
import type { AuditWithDetails } from "@/services/audits/audits.service";
import { auditNonComplianceCount } from "@/modules/audits/domain/audit";
import {
  visitIsOverdue,
  visitIsToday,
} from "@/modules/visits/domain/field-visit";
import type { VisitWithStore } from "@/services/visits/field-visits.service";
import type { MaintenanceWithStore } from "@/services/maintenance/maintenance.service";
import { maintenanceIsOverdue } from "@/modules/maintenance/domain/maintenance";
import { documentValidity } from "@/modules/documents/domain/document";
import type { DocumentWithStore } from "@/services/documents/documents.service";

export type AttentionFact =
  | { import: DataImport; kind: "failed_import"; priority: 1 }
  | { import: DataImport; kind: "rejected_import"; priority: 2 }
  | { kind: "overdue_action"; priority: 3 | 5; plan: PlanWithStore }
  | {
      kind: "overdue_maintenance";
      priority: 4 | 6;
      maintenance: MaintenanceWithStore;
    }
  | { kind: "overdue_visit"; priority: 7; visit: VisitWithStore }
  | { audit: AuditWithDetails; kind: "audit_non_compliance"; priority: 8 }
  | { document: DocumentWithStore; kind: "expired_document"; priority: 9 }
  | { kind: "missing_data"; priority: 10; store: Store }
  | { kind: "below_target"; priority: 11; row: RankingRow }
  | { kind: "negative_growth"; priority: 12; row: RankingRow };

export type DashboardProjection = {
  activeStores: Store[];
  actionPlans: PlanWithStore[];
  audits: AuditWithDetails[];
  inProgressAuditCount: number;
  openActionCount: number;
  overdueActionCount: number;
  nextVisit: VisitWithStore | null;
  todayVisitCount: number;
  visits: VisitWithStore[];
  maintenance: MaintenanceWithStore[];
  overdueMaintenanceCount: number;
  attention: AttentionFact[];
  belowTarget: RankingRow[];
  daily: ReturnType<typeof groupDaily>;
  lastImport: DataImport | null;
  missingActiveStores: Store[];
  negativeGrowth: RankingRow[];
  recentAuditNonConformities: AuditWithDetails[];
  ranking: RankingRow[];
  summary: AnalyticsSummary;
};

function dateDescending(left: DataImport, right: DataImport) {
  return right.created_at.localeCompare(left.created_at);
}

function terminalImportDate(item: DataImport) {
  return item.completed_at ?? item.created_at;
}

export function buildDashboardProjection(
  metrics: readonly AnalyticsMetric[],
  stores: readonly Store[],
  imports: readonly DataImport[],
  actionPlans: readonly PlanWithStore[] = [],
  audits: readonly AuditWithDetails[] = [],
  today = new Date().toISOString().slice(0, 10),
  visits: readonly VisitWithStore[] = [],
  maintenance: readonly MaintenanceWithStore[] = [],
  documents: readonly DocumentWithStore[] = [],
): DashboardProjection {
  const ranking = buildRanking(metrics);
  const activeStores = stores.filter((store) => store.is_active);
  const metricStoreIds = new Set(metrics.map((metric) => metric.store_id));
  const missingActiveStores = activeStores.filter(
    (store) => !metricStoreIds.has(store.id),
  );
  const belowTarget = ranking.filter(
    (row) => row.achievement !== null && row.achievement < 1,
  );
  const negativeGrowth = ranking.filter(
    (row) => row.growth !== null && row.growth < 0,
  );
  const overdueActions = actionPlans.filter((plan) =>
    isOverdue(plan.status, plan.due_date, today),
  );
  const urgentOverdueActions = overdueActions.filter(
    (plan) => plan.priority === "URGENT",
  );
  const otherOverdueActions = overdueActions.filter(
    (plan) => plan.priority !== "URGENT",
  );
  const overdueVisits = visits.filter((visit) => visitIsOverdue(visit));
  const overdueMaintenance = maintenance.filter((item) =>
    maintenanceIsOverdue(item),
  );
  const expiredDocuments = documents.filter(
    (item) =>
      !item.is_archived && documentValidity(item, today) === "expired",
  );
  const nextVisit =
    [...visits]
      .filter(
        (visit) =>
          visit.status === "SCHEDULED" || visit.status === "IN_PROGRESS",
      )
      .sort((left, right) =>
        left.scheduled_start_at.localeCompare(right.scheduled_start_at),
      )[0] ?? null;
  const failedImports = imports
    .filter((item) => item.status === "FAILED")
    .sort(dateDescending);
  const importsWithRejections = imports
    .filter((item) => item.status === "COMPLETED_WITH_ERRORS")
    .sort(dateDescending);
  const recentAuditNonConformities = audits
    .filter(
      (audit) =>
        audit.status === "COMPLETED" &&
        auditNonComplianceCount(audit.items) > 0,
    )
    .sort((left, right) => right.audit_date.localeCompare(left.audit_date))
    .slice(0, 5);
  const attention: AttentionFact[] = [
    ...failedImports.map((item): AttentionFact => ({
      import: item,
      kind: "failed_import",
      priority: 1,
    })),
    ...importsWithRejections.map((item): AttentionFact => ({
      import: item,
      kind: "rejected_import",
      priority: 2,
    })),
    ...urgentOverdueActions.map((plan): AttentionFact => ({
      kind: "overdue_action",
      plan,
      priority: 3,
    })),
    ...overdueMaintenance
      .filter((item) => item.priority === "URGENT")
      .map((maintenance): AttentionFact => ({
        kind: "overdue_maintenance",
        maintenance,
        priority: 4,
      })),
    ...otherOverdueActions.map((plan): AttentionFact => ({
      kind: "overdue_action",
      plan,
      priority: 5,
    })),
    ...overdueMaintenance
      .filter((item) => item.priority !== "URGENT")
      .map((maintenance): AttentionFact => ({
        kind: "overdue_maintenance",
        maintenance,
        priority: 6,
      })),
    ...overdueVisits.map((visit): AttentionFact => ({
      kind: "overdue_visit",
      priority: 7,
      visit,
    })),
    ...recentAuditNonConformities.map((audit): AttentionFact => ({
      audit,
      kind: "audit_non_compliance",
      priority: 8,
    })),
    ...expiredDocuments.map((document): AttentionFact => ({
      document,
      kind: "expired_document",
      priority: 9,
    })),
    ...missingActiveStores.map((store): AttentionFact => ({
      kind: "missing_data",
      priority: 10,
      store,
    })),
    ...belowTarget.map((row): AttentionFact => ({
      kind: "below_target",
      priority: 11,
      row,
    })),
    ...negativeGrowth.map((row): AttentionFact => ({
      kind: "negative_growth",
      priority: 12,
      row,
    })),
  ];
  const relevantImports = imports
    .filter(
      (item) =>
        item.status === "COMPLETED" || item.status === "COMPLETED_WITH_ERRORS",
    )
    .sort((left, right) =>
      terminalImportDate(right).localeCompare(terminalImportDate(left)),
    );

  return {
    activeStores,
    actionPlans: [...actionPlans],
    audits: [...audits],
    attention,
    belowTarget,
    daily: groupDaily(metrics),
    lastImport: relevantImports[0] ?? null,
    missingActiveStores,
    negativeGrowth,
    inProgressAuditCount: audits.filter(
      (audit) => audit.status === "DRAFT" || audit.status === "IN_PROGRESS",
    ).length,
    openActionCount: actionPlans.filter(
      (plan) => plan.status === "OPEN" || plan.status === "IN_PROGRESS",
    ).length,
    nextVisit,
    overdueActionCount: overdueActions.length,
    ranking,
    recentAuditNonConformities,
    summary: aggregateMetrics(metrics),
    todayVisitCount: visits.filter((visit) => visitIsToday(visit, today))
      .length,
    visits: [...visits],
    maintenance: [...maintenance],
    overdueMaintenanceCount: overdueMaintenance.length,
  };
}
