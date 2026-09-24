import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { PageHeader } from "@/components/ui/page-header";
import {
  transitionAuditAction,
  updateAuditItemAction,
} from "@/app/(protected)/auditorias/actions";
import {
  AUDIT_RESULT_LABELS,
  AUDIT_STATUS_LABELS,
  auditComplianceIndex,
  auditNonComplianceCount,
  auditProgress,
} from "@/modules/audits/domain/audit";
import { getAudit } from "@/services/audits/audits.service";
import { formatDate } from "@/utils/format";
import { ContextDocuments } from "@/modules/documents/ui/context-documents";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aviso?: string; erro?: string }>;
}) {
  const { id } = await params;
  const feedback = await searchParams;
  const result = await getAudit(id);
  if (!result.success) notFound();
  const audit = result.audit;
  const items = [...audit.items].sort((a, b) => a.sort_order - b.sort_order);
  const progress = auditProgress(items);
  const index = auditComplianceIndex(items);
  const change = (status: "DRAFT" | "IN_PROGRESS" | "COMPLETED" | "CANCELED") =>
    transitionAuditAction.bind(null, audit.id, status);
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <>
            <Link
              className="rounded-control border-line min-h-9 border px-3 text-xs font-bold"
              href={`/unidades/${audit.store_id}`}
            >
              Ver unidade
            </Link>
            {audit.status === "COMPLETED" || audit.status === "CANCELED" ? (
              <form action={change("IN_PROGRESS")}>
                <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                  Reabrir
                </button>
              </form>
            ) : null}
            {audit.status !== "CANCELED" && audit.status !== "COMPLETED" ? (
              <>
                <form action={change("IN_PROGRESS")}>
                  <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                    Iniciar
                  </button>
                </form>
                <form action={change("COMPLETED")}>
                  <button className="rounded-control bg-accent min-h-9 px-3 text-xs font-bold text-white">
                    Concluir
                  </button>
                </form>
                <form action={change("CANCELED")}>
                  <button className="rounded-control text-critical min-h-9 px-3 text-xs font-bold">
                    Cancelar
                  </button>
                </form>
              </>
            ) : null}
            <RecordDeleteDialog entityType="audit" id={audit.id} name={audit.template_name_snapshot} reinforced />
          </>
        }
        description={`${audit.store?.code} · ${audit.store?.name} · ${formatDate(audit.audit_date)} · ${audit.responsible_name}`}
        eyebrow={AUDIT_STATUS_LABELS[audit.status]}
        title={audit.template_name_snapshot}
      />
      {feedback.erro ? (
        <div className="mt-5">
          <Alert title="Não foi possível concluir a ação." tone="critical">
            {feedback.erro}
          </Alert>
        </div>
      ) : feedback.aviso ? (
        <div className="mt-5">
          <Alert title="Auditoria atualizada." tone="healthy">
            As informações foram salvas.
          </Alert>
        </div>
      ) : null}
      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-ink-muted text-xs">Progresso</p>
          <p className="mt-1 text-lg font-bold">
            {progress.answered} de {progress.total} · {progress.percent}%
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-ink-muted text-xs">Índice de conformidade</p>
          <p className="mt-1 text-lg font-bold">
            {index === null ? "—" : `${Math.round(index * 100)}%`}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-ink-muted text-xs">Não conformidades</p>
          <p className="mt-1 text-lg font-bold">
            {auditNonComplianceCount(items)}
          </p>
        </Card>
      </section>
      <section className="mt-7 grid gap-3">
        {items.map((item, index) => (
          <Card className="p-4 sm:p-5" key={item.id}>
            <form
              action={updateAuditItemAction.bind(null, audit.id, item.id)}
              className="grid gap-4"
            >
              <div>
                <p className="font-bold">
                  {index + 1}. {item.title}
                  {item.is_required ? " *" : ""}
                </p>
                {item.description ? (
                  <p className="text-ink-muted mt-1 text-sm">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <div className="grid gap-2 sm:grid-cols-4">
                <select
                  className="rounded-control border-line min-h-10 border px-3 text-sm"
                  defaultValue={item.result ?? ""}
                  disabled={
                    audit.status === "COMPLETED" || audit.status === "CANCELED"
                  }
                  name="result"
                >
                  <option value="">Ainda não respondido</option>
                  {Object.entries(AUDIT_RESULT_LABELS).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
                <input
                  className="rounded-control border-line min-h-10 border px-3 text-sm sm:col-span-2"
                  defaultValue={item.notes ?? ""}
                  disabled={
                    audit.status === "COMPLETED" || audit.status === "CANCELED"
                  }
                  name="notes"
                  placeholder="Observação opcional"
                />
                <button
                  className="rounded-control border-line min-h-10 border px-3 text-xs font-bold"
                  disabled={
                    audit.status === "COMPLETED" || audit.status === "CANCELED"
                  }
                  type="submit"
                >
                  Salvar item
                </button>
              </div>
            </form>
          </Card>
        ))}
      </section>
      <ContextDocuments
        context={{ id: audit.id, kind: "audit" }}
        storeId={audit.store_id}
      />
    </PageContainer>
  );
}
