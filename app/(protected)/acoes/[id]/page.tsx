import Link from "next/link";
import { notFound } from "next/navigation";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import {
  ACTION_PRIORITY_LABELS,
  ACTION_STATUS_LABELS,
  isOverdue,
  taskProgress,
} from "@/modules/actions/domain/action-plan";
import { TaskForm } from "@/modules/actions/ui/task-form";
import {
  completeTaskAction,
  transitionActionPlanAction,
} from "@/app/(protected)/acoes/actions";
import { getActionPlan } from "@/services/actions/action-plans.service";
import {
  activeNames,
  listResponsibles,
} from "@/services/registries/general-registries.service";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { formatDate } from "@/utils/format";
import { ContextDocuments } from "@/modules/documents/ui/context-documents";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
export default async function ActionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [result, responsibles] = await Promise.all([
    getActionPlan(id),
    listResponsibles(),
  ]);
  if (!result.success && "kind" in result) notFound();
  if (!result.success)
    return (
      <PageContainer>
        <p className="text-critical">{result.message}</p>
      </PageContainer>
    );
  const { plan } = result;
  const progress = taskProgress(plan.tasks);
  const overdue = isOverdue(plan.status, plan.due_date, operationalDate());
  return (
    <PageContainer size="wide">
      <Link className="text-primary" href="/acoes">
        Voltar para ações
      </Link>
      <PageHeader
        actions={
          <>
            <Link
              className="rounded-control border-line border px-3 py-2 text-sm"
              href={`/acoes/${id}/editar`}
            >
              Editar
            </Link>
            {plan.status !== "COMPLETED" ? (
              <form
                action={transitionActionPlanAction.bind(null, id, "COMPLETED")}
              >
                <button className="rounded-control bg-primary px-3 py-2 text-sm text-white">
                  Concluir ação
                </button>
              </form>
            ) : (
              <form action={transitionActionPlanAction.bind(null, id, "OPEN")}>
                <button className="rounded-control border-line border px-3 py-2 text-sm">
                  Reabrir
                </button>
              </form>
            )}
            <form
              action={transitionActionPlanAction.bind(null, id, "CANCELED")}
            >
              <button className="text-critical px-3 py-2 text-sm">
                Cancelar
              </button>
            </form>
            <RecordDeleteDialog entityType="action_plan" id={plan.id} name={plan.title} reinforced />
          </>
        }
        description={`${plan.store.code} · ${plan.store.name} · ${plan.responsible_name} · prazo ${formatDate(plan.due_date)}${overdue ? " · Atrasada" : ""}`}
        eyebrow={`${ACTION_STATUS_LABELS[plan.status]} · ${ACTION_PRIORITY_LABELS[plan.priority]}`}
        title={plan.title}
      />
      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-bold">Problema</h2>
          <p className="text-ink-muted mt-2 text-sm">{plan.problem}</p>
          <h2 className="mt-5 font-bold">Ação planejada</h2>
          <p className="text-ink-muted mt-2 text-sm">
            {plan.action_description}
          </p>
          <h2 className="mt-5 font-bold">Resultado</h2>
          <p className="text-ink-muted mt-2 text-sm">
            {plan.result || "Resultado não informado."}
          </p>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold">Tarefas</h2>
          <p className="text-ink-muted mt-1 text-sm">
            {progress.completed} de {progress.total} concluídas
          </p>
          <div className="mt-4 divide-y">
            {plan.tasks.map((task) => (
              <div className="py-3" key={task.id}>
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{task.title}</p>
                  {task.status !== "COMPLETED" ? (
                    <form action={completeTaskAction.bind(null, id, task.id)}>
                      <button className="text-primary text-xs font-bold">
                        Concluir
                      </button>
                    </form>
                  ) : (
                    <span className="text-healthy text-xs">Concluída</span>
                  )}
                </div>
                <p className="text-ink-muted text-xs">
                  {task.responsible_name || "Sem responsável"}
                  {task.due_date ? ` · ${formatDate(task.due_date)}` : ""}
                </p>
              </div>
            ))}
          </div>
          <div className="border-line mt-5 border-t pt-5">
            <TaskForm
              actionId={id}
              responsibleNames={
                responsibles.success ? activeNames(responsibles.records) : []
              }
            />
          </div>
        </Card>
      </div>
      <ContextDocuments
        context={{ id: plan.id, kind: "action" }}
        storeId={plan.store_id}
      />
    </PageContainer>
  );
}
