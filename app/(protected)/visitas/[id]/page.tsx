import { ArrowLeft, CalendarClock, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  reopenVisitAction,
  transitionVisitAction,
} from "@/app/(protected)/visitas/actions";
import { PageContainer } from "@/components/layout/page-container";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  VISIT_STATUS_LABELS,
  visitIsOverdue,
  visitStatusTone,
} from "@/modules/visits/domain/field-visit";
import { VisitNotesForm } from "@/modules/visits/ui/visit-notes-form";
import { getFieldVisit } from "@/services/visits/field-visits.service";
import { formatDateTime } from "@/utils/format";
import { ContextDocuments } from "@/modules/documents/ui/context-documents";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";

export default async function VisitDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}) {
  const { id } = await params;
  const [{ notice }, result] = await Promise.all([
    searchParams,
    getFieldVisit(id),
  ]);
  if (!result.success && "kind" in result) notFound();
  if (!result.success)
    return (
      <PageContainer>
        <ErrorState description={result.message} title="Visita indisponível" />
      </PageContainer>
    );
  const { visit } = result;
  const overdue = visitIsOverdue(visit);
  const change = (status: "IN_PROGRESS" | "COMPLETED" | "CANCELED") =>
    transitionVisitAction.bind(null, visit.id, visit.store_id, status);
  return (
    <PageContainer size="wide">
      <Link
        className="text-primary mb-5 inline-flex items-center gap-1.5 text-xs font-bold"
        href="/visitas"
      >
        <ArrowLeft className="size-3.5" />
        Voltar para visitas
      </Link>
      <PageHeader
        actions={
          <>
            <StatusBadge
              label={VISIT_STATUS_LABELS[visit.status]}
              tone={visitStatusTone(visit.status)}
            />
            <Link
              className="rounded-control border-line bg-surface hover:border-primary inline-flex min-h-9 items-center gap-1.5 border px-3 text-xs font-bold transition-colors"
              href={`/visitas/${visit.id}/editar`}
            >
              <Pencil className="size-3.5" />
              Editar
            </Link>
            {visit.status === "SCHEDULED" ? (
              <form action={change("IN_PROGRESS")}>
                <button className="rounded-control bg-accent hover:bg-accent-hover min-h-9 px-3 text-xs font-bold text-white transition-colors">
                  Iniciar visita
                </button>
              </form>
            ) : null}
            {visit.status === "IN_PROGRESS" ? (
              <>
                <form action={change("COMPLETED")}>
                  <button className="rounded-control bg-accent hover:bg-accent-hover min-h-9 px-3 text-xs font-bold text-white transition-colors">
                    Concluir visita
                  </button>
                </form>
                <form action={change("CANCELED")}>
                  <button className="text-critical min-h-9 px-3 text-xs font-bold">
                    Cancelar
                  </button>
                </form>
              </>
            ) : null}
            {visit.status === "SCHEDULED" ? (
              <form action={change("CANCELED")}>
                <button className="text-critical min-h-9 px-3 text-xs font-bold">
                  Cancelar
                </button>
              </form>
            ) : null}
            {visit.status === "COMPLETED" || visit.status === "CANCELED" ? (
              <form
                action={reopenVisitAction.bind(null, visit.id, visit.store_id)}
              >
                <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                  Reabrir
                </button>
              </form>
            ) : null}
            <RecordDeleteDialog entityType="field_visit" id={visit.id} name={visit.objective} />
          </>
        }
        description={`${visit.store.code} · ${visit.store.name} · ${visit.responsible_name}`}
        eyebrow={visit.visit_type_name_snapshot}
        title={visit.objective}
      />
      {notice === "saved" ? (
        <div className="mt-5">
          <Alert title="Visita salva." tone="healthy">
            O planejamento da visita foi atualizado.
          </Alert>
        </div>
      ) : notice === "error" ? (
        <div className="mt-5">
          <Alert title="Não foi possível atualizar a visita." tone="critical">
            Revise o status atual e tente novamente.
          </Alert>
        </div>
      ) : null}
      <section className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex gap-3">
            <span className="bg-accent-soft text-primary grid size-9 place-items-center rounded-full">
              <CalendarClock className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold">Planejamento</h2>
              <p className="text-ink-muted mt-1 text-xs">
                Quando, onde e por quem a visita será conduzida.
              </p>
            </div>
          </div>
          <dl className="mt-5 grid gap-4 text-sm">
            <div>
              <dt className="text-ink-muted text-xs">Unidade</dt>
              <dd className="mt-1 font-bold">
                <Link
                  className="text-primary"
                  href={`/unidades/${visit.store_id}`}
                >
                  {visit.store.code} · {visit.store.name}
                </Link>
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted text-xs">Tipo</dt>
              <dd className="mt-1 font-semibold">
                {visit.visit_type_name_snapshot}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted text-xs">Data e horário</dt>
              <dd className="mt-1 font-semibold">
                {formatDateTime(visit.scheduled_start_at)}
                {visit.scheduled_end_at
                  ? ` até ${formatDateTime(visit.scheduled_end_at)}`
                  : ""}
                {overdue ? (
                  <span className="text-critical ml-2 text-xs">Atrasada</span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted text-xs">Responsável</dt>
              <dd className="mt-1 font-semibold">{visit.responsible_name}</dd>
            </div>
            <div>
              <dt className="text-ink-muted text-xs">Status</dt>
              <dd className="mt-2">
                <StatusBadge
                  label={VISIT_STATUS_LABELS[visit.status]}
                  tone={visitStatusTone(visit.status)}
                />
              </dd>
            </div>
          </dl>
        </Card>
        <VisitNotesForm visit={visit} />
      </section>
      <ContextDocuments
        context={{ id: visit.id, kind: "visit" }}
        storeId={visit.store_id}
      />
    </PageContainer>
  );
}
