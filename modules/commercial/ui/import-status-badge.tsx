import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import type { DataImportStatus } from "@/modules/commercial/domain/data-import";

const statusMeta: Record<
  DataImportStatus,
  { label: string; tone: StatusTone }
> = {
  COMPLETED: { label: "Concluída", tone: "healthy" },
  COMPLETED_WITH_ERRORS: { label: "Concluída com erros", tone: "attention" },
  FAILED: { label: "Falhou", tone: "critical" },
  PROCESSING: { label: "Processando", tone: "information" },
};

export function ImportStatusBadge({ status }: { status: DataImportStatus }) {
  const meta = statusMeta[status];
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}
