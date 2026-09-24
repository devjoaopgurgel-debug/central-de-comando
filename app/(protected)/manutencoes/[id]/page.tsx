import Link from "next/link";
import { notFound } from "next/navigation";
import { transitionMaintenanceAction } from "@/app/(protected)/manutencoes/actions";
import { Card } from "@/components/ui/card";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  MAINTENANCE_PRIORITY_LABELS,
  MAINTENANCE_STATUS_LABELS,
  maintenanceIsOverdue,
} from "@/modules/maintenance/domain/maintenance";
import { getMaintenance } from "@/services/maintenance/maintenance.service";
import { formatDate, formatDateTime } from "@/utils/format";
import { ContextDocuments } from "@/modules/documents/ui/context-documents";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";
const money = (value: number | null) =>
  value === null
    ? "—"
    : value.toLocaleString("pt-BR", { currency: "BRL", style: "currency" });
export default async function MaintenanceDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getMaintenance(id);
  if (!result.success && "kind" in result) notFound();
  if (!result.success)
    return (
      <PageContainer>
        <p className="text-critical">{result.message}</p>
      </PageContainer>
    );
  const { item } = result;
  const change = (
    status: "IN_PROGRESS" | "WAITING" | "COMPLETED" | "CANCELED",
  ) => transitionMaintenanceAction.bind(null, item.id, item.store_id, status);
  const active = ["OPEN", "IN_PROGRESS", "WAITING"].includes(item.status);
  return (
    <PageContainer size="wide">
      <Link className="text-primary text-xs font-bold" href="/manutencoes">
        Voltar para Manutenção
      </Link>
      <PageHeader
        actions={
          <>
            <StatusBadge
              label={MAINTENANCE_STATUS_LABELS[item.status]}
              tone={
                item.status === "COMPLETED"
                  ? "healthy"
                  : item.status === "IN_PROGRESS"
                    ? "information"
                    : "neutral"
              }
            />
            <Link
              className="rounded-control border-line min-h-9 border px-3 text-xs font-bold"
              href={`/manutencoes/${item.id}/editar`}
            >
              Editar
            </Link>
            {item.status === "OPEN" ? (
              <form action={change("IN_PROGRESS")}>
                <button className="rounded-control bg-accent min-h-9 px-3 text-xs font-bold text-white">
                  Iniciar
                </button>
              </form>
            ) : null}
            {item.status === "IN_PROGRESS" ? (
              <form action={change("WAITING")}>
                <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                  Aguardar
                </button>
              </form>
            ) : null}
            {item.status === "WAITING" ? (
              <form action={change("IN_PROGRESS")}>
                <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                  Retomar
                </button>
              </form>
            ) : null}
            {active ? (
              <form action={change("CANCELED")}>
                <button className="text-critical min-h-9 px-3 text-xs font-bold">
                  Cancelar
                </button>
              </form>
            ) : (
              <form action={change("IN_PROGRESS")}>
                <button className="rounded-control border-line min-h-9 border px-3 text-xs font-bold">
                  Reabrir
                </button>
              </form>
            )}
            <RecordDeleteDialog entityType="maintenance_request" id={item.id} name={item.title} reinforced />
          </>
        }
        description={`${item.store.code} · ${item.store.name} · ${item.maintenance_type_name_snapshot}`}
        eyebrow={MAINTENANCE_PRIORITY_LABELS[item.priority]}
        title={item.title}
      />
      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-bold">Ocorrência</h2>
          <p className="text-ink-muted mt-2 text-sm">{item.description}</p>
          <dl className="mt-5 grid gap-3 text-sm">
            <div>
              Responsável: <b>{item.responsible_name ?? "Não definido"}</b>
            </div>
            <div>
              Fornecedor:{" "}
              {item.supplier_id ? (
                <Link
                  className="text-primary font-bold"
                  href={`/fornecedores/${item.supplier_id}`}
                >
                  {item.supplier_name ?? "Fornecedor cadastrado"}
                </Link>
              ) : (
                <b>{item.supplier_name ?? "Não definido"}</b>
              )}
            </div>
            <div>
              Aberta em: <b>{formatDateTime(item.opened_at)}</b>
            </div>
            <div>
              Prazo:{" "}
              <b>
                {item.due_date ? formatDate(item.due_date) : "Não definido"}
              </b>
              {maintenanceIsOverdue(item) ? (
                <span className="text-critical ml-2 font-bold">Atrasada</span>
              ) : null}
            </div>
            <div>
              Custo estimado: <b>{money(item.estimated_cost)}</b>
            </div>
            <div>
              Custo final: <b>{money(item.final_cost)}</b>
            </div>
            <div>
              Resolução: <b>{item.resolution ?? "Ainda não registrada"}</b>
            </div>
          </dl>
          <Link
            className="text-primary mt-5 inline-block text-sm font-bold"
            href={`/acoes/nova?unidade=${item.store_id}&origem=manutencao&titulo=${encodeURIComponent(item.title)}`}
          >
            Criar ação relacionada
          </Link>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold">Histórico</h2>
          <ol className="border-line mt-4 grid gap-4 border-l pl-4">
            {[...item.updates]
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
              .map((update) => (
                <li className="text-sm" key={update.id}>
                  <p className="font-bold">
                    {formatDateTime(update.created_at)}
                  </p>
                  <p className="text-ink-muted">
                    {update.note ??
                      `${update.from_status ?? ""} → ${update.to_status ?? ""}`}
                  </p>
                </li>
              ))}
          </ol>
        </Card>
        {item.status === "IN_PROGRESS" || item.status === "WAITING" ? (
          <Card className="p-5 lg:col-span-2">
            <h2 className="font-bold">Concluir ocorrência</h2>
            <p className="text-ink-muted mt-1 text-sm">
              Registre a solução aplicada e, se houver, o custo final antes de
              concluir.
            </p>
            <form
              action={change("COMPLETED")}
              className="mt-4 grid gap-4 sm:grid-cols-[1fr_12rem_auto]"
            >
              <textarea
                className="rounded-control border-line min-h-24 border px-3 py-2 text-sm sm:col-span-2"
                name="resolution"
                placeholder="Resolução aplicada *"
                required
              />
              <input
                className="rounded-control border-line min-h-10 border px-3 text-sm"
                min="0"
                name="final_cost"
                placeholder="Custo final (R$)"
                step="0.01"
                type="number"
              />
              <button
                className="rounded-control bg-accent min-h-10 px-4 text-sm font-bold text-white"
                type="submit"
              >
                Concluir
              </button>
            </form>
          </Card>
        ) : null}
      </div>
      <ContextDocuments
        context={{ id: item.id, kind: "maintenance" }}
        storeId={item.store_id}
      />
    </PageContainer>
  );
}
