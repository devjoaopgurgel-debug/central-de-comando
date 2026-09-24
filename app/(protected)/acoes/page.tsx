import { FilterX, Plus, Search } from "lucide-react";
import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ExportButtons } from "@/modules/commercial/ui/export-buttons";
import {
  ACTION_PRIORITY_LABELS,
  ACTION_STATUS_LABELS,
  isOverdue,
  taskProgress,
} from "@/modules/actions/domain/action-plan";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { listActionPlans } from "@/services/actions/action-plans.service";
import { listStores } from "@/services/stores/store.service";
import { formatDate } from "@/utils/format";
export default async function ActionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    unidade?: string;
    status?: string;
    prioridade?: string;
    prazo?: "current" | "overdue";
  }>;
}) {
  const p = await searchParams;
  const [result, stores] = await Promise.all([
    listActionPlans({
      due: p.prazo,
      priority: p.prioridade,
      q: p.q,
      status: p.status,
      storeId: p.unidade,
      today: operationalDate(),
    }),
    listStores(),
  ]);
  const filtered = Boolean(p.q || p.unidade || p.status || p.prioridade || p.prazo);
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <Link
            className="rounded-control border-accent bg-accent inline-flex min-h-10 items-center gap-2 border px-4 text-sm font-semibold text-white"
            href="/acoes/nova"
          >
            <Plus className="size-4" />
            Nova ação
          </Link>
        }
        description="Acompanhe problemas, responsáveis, prazos e resultados das unidades."
        eyebrow="Operação"
        title="Ações"
      />
      {result.success ? (
        <>
          <div className="mt-6">
            <FilterBar
              actions={filtered ? <Link className="text-primary inline-flex min-h-8 items-center gap-1 text-xs font-bold" href="/acoes"><FilterX className="size-3.5" />Limpar</Link> : undefined}
              resultLabel={`${result.plans.length} ação(ões)`}
            >
              <form className="contents" method="get">
                <Input defaultValue={p.q} id="q" label="Buscar" name="q" placeholder="Ação, problema ou responsável" type="search" />
                <Select defaultValue={p.unidade ?? ""} id="unidade" label="Unidade" name="unidade"><option value="">Todas</option>{stores.success ? stores.stores.map((store) => <option key={store.id} value={store.id}>{store.code} · {store.name}</option>) : null}</Select>
                <Select defaultValue={p.status ?? ""} id="status" label="Status" name="status"><option value="">Todos</option>{Object.entries(ACTION_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select>
                <details className="border-line self-end border px-3 py-2 text-xs font-bold">
                  <summary className="cursor-pointer">Mais filtros</summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <Select defaultValue={p.prioridade ?? ""} id="prioridade" label="Prioridade" name="prioridade"><option value="">Todas</option>{Object.entries(ACTION_PRIORITY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</Select>
                    <Select defaultValue={p.prazo ?? ""} id="prazo" label="Prazo" name="prazo"><option value="">Todos</option><option value="current">Em dia</option><option value="overdue">Atrasadas</option></Select>
                  </div>
                </details>
                <Button className="self-end" icon={<Search className="size-4" />} type="submit">Aplicar</Button>
              </form>
            </FilterBar>
          </div>
          <ExportButtons
            fileName="acoes"
            headers={[
              "Unidade",
              "Ação",
              "Problema",
              "Responsável",
              "Prioridade",
              "Prazo",
              "Status",
              "Atrasada",
              "Tarefas concluídas",
              "Total de tarefas",
              "Custo",
              "Resultado",
            ]}
            rows={result.plans.map((plan) => {
              const progress = taskProgress(plan.tasks);
              return {
                Ação: plan.title,
                Atrasada: isOverdue(
                  plan.status,
                  plan.due_date,
                  operationalDate(),
                )
                  ? "Sim"
                  : "Não",
                Custo: plan.cost,
                Prazo: plan.due_date,
                Prioridade: ACTION_PRIORITY_LABELS[plan.priority],
                Problema: plan.problem,
                Responsável: plan.responsible_name,
                Resultado: plan.result,
                Status: ACTION_STATUS_LABELS[plan.status],
                "Tarefas concluídas": progress.completed,
                "Total de tarefas": progress.total,
                Unidade: `${plan.store.code} · ${plan.store.name}`,
              };
            })}
          />
          <Card className="mt-4 overflow-x-auto">
            {result.plans.length ? (
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="bg-surface-subtle text-ink-muted text-xs">
                    <th>Ação</th>
                    <th>Unidade</th>
                    <th>Responsável</th>
                    <th>Prioridade</th>
                    <th>Prazo</th>
                    <th>Status</th>
                    <th>Progresso</th>
                  </tr>
                </thead>
                <tbody>
                  {result.plans.map((plan) => {
                    const progress = taskProgress(plan.tasks);
                    const overdue = isOverdue(
                      plan.status,
                      plan.due_date,
                      operationalDate(),
                    );
                    return (
                      <tr className="border-line border-t" key={plan.id}>
                        <td className="p-4 font-bold">
                          <Link
                            className="text-primary"
                            href={`/acoes/${plan.id}`}
                          >
                            {plan.title}
                          </Link>
                        </td>
                        <td className="p-4">
                          {plan.store.code} · {plan.store.name}
                        </td>
                        <td className="p-4">{plan.responsible_name}</td>
                        <td className="p-4">
                          {ACTION_PRIORITY_LABELS[plan.priority]}
                        </td>
                        <td className="p-4">
                          {formatDate(plan.due_date)}
                          {overdue ? (
                            <span className="text-critical block text-xs">
                              Atrasada
                            </span>
                          ) : null}
                        </td>
                        <td className="p-4">
                          {ACTION_STATUS_LABELS[plan.status]}
                        </td>
                        <td className="p-4">
                          {progress.completed} de {progress.total}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <EmptyState
                action={
                  <Link className="text-primary font-bold" href="/acoes/nova">
                    Nova ação
                  </Link>
                }
                description="Use ações para acompanhar problemas, responsáveis e prazos das unidades."
                title="Nenhuma ação cadastrada"
              />
            )}
          </Card>
        </>
      ) : (
        <p className="text-critical mt-7">{result.message}</p>
      )}
    </PageContainer>
  );
}
