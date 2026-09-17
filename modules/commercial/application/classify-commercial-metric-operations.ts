import type { CommercialMetricInput } from "@/modules/commercial/domain/commercial-metric";
import type { DataImportStatus } from "@/modules/commercial/domain/data-import";

export function classifyCommercialMetricOperations(
  metrics: readonly CommercialMetricInput[],
  existingKeys: ReadonlySet<string>,
) {
  let insertedRows = 0;
  let updatedRows = 0;
  for (const metric of metrics) {
    if (existingKeys.has(`${metric.store_id}:${metric.metric_date}`)) {
      updatedRows += 1;
    } else {
      insertedRows += 1;
    }
  }
  return { insertedRows, updatedRows };
}

export function getCompletedImportStatus(
  rejectedRows: number,
): Extract<DataImportStatus, "COMPLETED" | "COMPLETED_WITH_ERRORS"> {
  return rejectedRows > 0 ? "COMPLETED_WITH_ERRORS" : "COMPLETED";
}
