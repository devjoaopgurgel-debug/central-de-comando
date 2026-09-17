import { ArrowLeft, MapPin, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { PageContainer } from "@/components/layout/page-container";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  STORE_OWNERSHIP_TYPE_LABELS,
  STORE_STATUS_META,
  STORE_UNIT_TYPE_LABELS,
} from "@/modules/stores/domain/store";
import { DeleteStoreDialog } from "@/modules/stores/ui/delete-store-dialog";
import { StoreLogoManager } from "@/modules/stores/ui/store-logo-manager";
import { StoreDetailTabs } from "@/modules/stores/ui/store-detail-tabs";
import { getStoreById } from "@/services/stores/store.service";
import { getStoreLogoUrl } from "@/services/stores/store-logo.service";
import { listActionPlans } from "@/services/actions/action-plans.service";
import { listAudits } from "@/services/audits/audits.service";
import {
  auditComplianceIndex,
  auditNonComplianceCount,
  auditProgress,
  AUDIT_STATUS_LABELS,
} from "@/modules/audits/domain/audit";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import {
  ACTION_PRIORITY_LABELS,
  ACTION_STATUS_LABELS,
  isOverdue,
} from "@/modules/actions/domain/action-plan";
import { formatDate, formatDateTime } from "@/utils/format";
import { getCommercialAnalytics } from "@/services/commercial/commercial-analytics.service";
import { aggregateMetrics } from "@/modules/commercial/analytics/commercial-analytics";
import {
  showMoney,
  showPercent,
} from "@/modules/commercial/analytics/analytics-format";
import { listFieldVisits } from "@/services/visits/field-visits.service";
import {
  VISIT_STATUS_LABELS,
  visitIsOverdue,
  visitIsToday,
} from "@/modules/visits/domain/field-visit";
import { listMaintenance } from "@/services/maintenance/maintenance.service";
import {
  MAINTENANCE_PRIORITY_LABELS,
  MAINTENANCE_STATUS_LABELS,
  maintenanceIsOverdue,
} from "@/modules/maintenance/domain/maintenance";
import { documentValidity } from "@/modules/documents/domain/document";
import { listDocuments } from "@/services/documents/documents.service";

export const metadata: Metadata = { title: "Detalhes da unidade" };

type UnitPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string | string[] }>;
};

function DetailItem({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="border-line border-b py-4 last:border-b-0 sm:border-b-0 sm:py-0">
      <dt className="text-ink-muted text-[10px] font-bold tracking-[0.08em] uppercase">
        {label}
      </dt>
      <dd className="text-ink mt-1.5 text-sm font-semibold">{value}</dd>
    </div>
  );
}

export default async function UnitPage({
  params,
  searchParams,
}: UnitPageProps) {
  const { id } = await params;
  const noticeValue = (await searchParams).notice;
  const notice = Array.isArray(noticeValue) ? noticeValue[0] : noticeValue;
  const endDate = operationalDate();
  const startDate = `${endDate.slice(0, 8)}01`;
  const [
    result,
    actionResult,
    auditResult,
    commercialResult,
    visitResult,
    maintenanceResult,
    documentsResult,
  ] = await Promise.all([
    getStoreById(id),
    listActionPlans({ storeId: id, today: operationalDate() }),
    listAudits({ storeId: id }),
    getCommercialAnalytics({ endDate, startDate, storeId: id }),
    listFieldVisits({ storeId: id }),
    listMaintenance({ storeId: id }),
    listDocuments({ storeId: id, status: "active" }),
  ]);

  if (!result.success && result.kind === "not_found") {
    notFound();
  }

  if (!result.success) {
    return (
      <PageContainer size="wide">
        <Link
          className="text-primary mb-6 inline-flex items-center gap-1.5 text-xs font-bold"
          href="/unidades"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Voltar para unidades
        </Link>
        <Card>
          <ErrorState
            action={
              <Link
                className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center border px-3 text-xs font-semibold transition-colors"
                href={`/unidades/${id}`}
              >
                Tentar novamente
              </Link>
            }
            description={result.message}
            title="Unidade indisponível"
          />
        </Card>
      </PageContainer>
    );
  }

  const { store } = result;
  const status = STORE_STATUS_META[store.status];
  const logoUrl = await getStoreLogoUrl(store.id, store.logo_path);

  return (
    <PageContainer size="wide">
      <Link
        className="text-primary mb-5 inline-flex items-center gap-1.5 text-xs font-bold"
        href="/unidades"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        Voltar para unidades
      </Link>

      <PageHeader
        actions={
          <>
            <StatusBadge label={status.label} tone={status.tone} />
            <Link
              className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors"
              href={`/unidades/${store.id}/editar`}
            >
              <Pencil aria-hidden="true" className="size-3.5" />
              Editar
            </Link>
            <DeleteStoreDialog
              storeCode={store.code}
              storeId={store.id}
              storeName={store.name}
            />
          </>
        }
        description={`${store.address} · ${store.city}/${store.state}`}
        eyebrow={store.code}
        title={store.name}
      />

      {notice === "created" || notice === "updated" ? (
        <div className="mt-6">
          <Alert
            title={
              notice === "created"
                ? "Unidade criada com sucesso."
                : "Unidade atualizada com sucesso."
            }
            tone="healthy"
          >
            Os dados exibidos abaixo já refletem o cadastro salvo.
          </Alert>
        </div>
      ) : null}

      <StoreLogoManager
        code={store.code}
        logoUrl={logoUrl}
        storeId={store.id}
      />

      <StoreDetailTabs>
        <div data-tab="summary">
          <Card className="overflow-hidden">
            <div className="border-line flex items-center gap-3 border-b px-5 py-4 sm:px-6">
              <span className="bg-primary-soft text-primary grid size-9 place-items-center rounded-full">
                <MapPin aria-hidden="true" className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold">Dados cadastrais</h2>
                <p className="text-ink-muted mt-0.5 text-[11px]">
                  Informações registradas no cadastro mestre
                </p>
              </div>
            </div>

            <dl className="grid px-5 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-6 sm:p-6 lg:grid-cols-4">
              <DetailItem label="Código" value={store.code} />
              <DetailItem label="Nome" value={store.name} />
              <DetailItem
                label="Cidade / UF"
                value={`${store.city}/${store.state}`}
              />
              <DetailItem label="Endereço" value={store.address} />
              <DetailItem label="Gerente" value={store.manager_name} />
              <DetailItem
                label="Tipo de unidade"
                value={STORE_UNIT_TYPE_LABELS[store.unit_type]}
              />
              <DetailItem
                label="Propriedade"
                value={STORE_OWNERSHIP_TYPE_LABELS[store.ownership_type]}
              />
              <DetailItem
                label="Data de abertura"
                value={formatDate(store.opening_date)}
              />
              <DetailItem
                label="Equipe"
                value={`${store.employees_count} ${store.employees_count === 1 ? "pessoa" : "pessoas"}`}
              />
              <DetailItem label="Status" value={status.label} />
              <DetailItem
                label="Cadastro ativo"
                value={store.is_active ? "Sim" : "Não"}
              />
              <DetailItem
                label="Última atualização"
                value={formatDateTime(store.updated_at)}
              />
            </dl>
          </Card>
        </div>

        <div data-tab="commercial">
          <section aria-labelledby="store-commercial-title" className="mt-7">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  className="text-xl font-semibold"
                  id="store-commercial-title"
                >
                  Comercial
                </h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Desempenho da unidade no período atual.
                </p>
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <Link
                  className="text-primary"
                  href={`/indicadores?inicio=${startDate}&fim=${endDate}&unidade=${store.id}`}
                >
                  Ver indicadores
                </Link>
                <Link className="text-primary" href="/importacoes">
                  Ver importações
                </Link>
              </div>
            </div>
            {commercialResult.success && commercialResult.metrics.length ? (
              (() => {
                const summary = aggregateMetrics(commercialResult.metrics);
                return (
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      ["Receita", showMoney(summary.revenue)],
                      ["Meta", showMoney(summary.meta)],
                      ["Atingimento", showPercent(summary.achievement)],
                      ["Crescimento vs LY", showPercent(summary.growth)],
                    ].map(([label, value]) => (
                      <Card className="p-4" key={label}>
                        <p className="text-ink-muted text-xs">{label}</p>
                        <p
                          className="text-ink mt-1 text-xl font-bold"
                          data-numeric
                        >
                          {value}
                        </p>
                      </Card>
                    ))}
                  </div>
                );
              })()
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  Nenhum dado comercial foi encontrado para esta unidade no
                  período atual.
                </p>
                <Link
                  className="text-primary mt-2 inline-block text-sm font-bold"
                  href="/importacoes/nova"
                >
                  Importar dados
                </Link>
              </Card>
            )}
          </section>
        </div>

        <div data-tab="audits">
          <section aria-labelledby="store-audits-title" className="mt-9">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold" id="store-audits-title">
                  Auditorias
                </h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Histórico de verificações operacionais da unidade.
                </p>
              </div>
              <Link
                className="text-primary text-xs font-bold"
                href={`/auditorias?unidade=${store.id}`}
              >
                Ver todas as auditorias
              </Link>
            </div>
            {auditResult.success && auditResult.audits.length ? (
              (() => {
                const latest = auditResult.audits[0]!;
                const inProgress = auditResult.audits.filter(
                  (a) => a.status === "IN_PROGRESS" || a.status === "DRAFT",
                ).length;
                const completed = auditResult.audits.filter(
                  (a) => a.status === "COMPLETED",
                ).length;
                return (
                  <Card className="overflow-hidden">
                    <div className="border-line grid grid-cols-3 border-b p-4 text-center text-sm">
                      <div>
                        <p className="text-ink-muted text-xs">Concluídas</p>
                        <p className="font-bold">{completed}</p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">Em andamento</p>
                        <p className="font-bold">{inProgress}</p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">
                          Última: não conformes
                        </p>
                        <p className="text-critical font-bold">
                          {auditNonComplianceCount(latest.items)}
                        </p>
                      </div>
                    </div>
                    <ul className="divide-line divide-y">
                      {auditResult.audits.slice(0, 5).map((a) => {
                        const i = auditComplianceIndex(a.items);
                        const p = auditProgress(a.items);
                        return (
                          <li className="p-4" key={a.id}>
                            <Link
                              className="text-primary font-bold"
                              href={`/auditorias/${a.id}`}
                            >
                              {formatDate(a.audit_date)} ·{" "}
                              {a.template_name_snapshot}
                            </Link>
                            <p className="text-ink-muted mt-1 text-xs">
                              {AUDIT_STATUS_LABELS[a.status]} · {p.answered}/
                              {p.total} respondidos ·{" "}
                              {i === null ? "—" : `${Math.round(i * 100)}%`} ·{" "}
                              {auditNonComplianceCount(a.items)} não
                              conformidades
                            </p>
                          </li>
                        );
                      })}
                    </ul>
                  </Card>
                );
              })()
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  Nenhuma auditoria registrada para esta unidade.
                </p>
                <Link
                  className="text-primary mt-2 inline-block text-sm font-bold"
                  href={`/auditorias/nova?unidade=${store.id}`}
                >
                  Nova auditoria
                </Link>
              </Card>
            )}
          </section>
        </div>

        <div data-tab="actions">
          <section aria-labelledby="store-actions-title" className="mt-9">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold" id="store-actions-title">
                  Ações
                </h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Acompanhamento operacional desta unidade.
                </p>
              </div>
              <Link
                className="text-primary text-xs font-bold"
                href={`/acoes?unidade=${store.id}`}
              >
                Ver todas as ações
              </Link>
            </div>
            {actionResult.success ? (
              (() => {
                const overdue = actionResult.plans.filter((plan) =>
                  isOverdue(plan.status, plan.due_date, operationalDate()),
                );
                const open = actionResult.plans.filter(
                  (plan) =>
                    plan.status === "OPEN" || plan.status === "IN_PROGRESS",
                );
                const completed = actionResult.plans.filter(
                  (plan) => plan.status === "COMPLETED",
                );
                return (
                  <Card className="overflow-hidden">
                    <div className="border-line grid grid-cols-3 border-b p-4 text-center text-sm">
                      <div>
                        <p className="text-ink-muted text-xs">Abertas</p>
                        <p className="font-bold">{open.length}</p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">Atrasadas</p>
                        <p className="text-critical font-bold">
                          {overdue.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">Concluídas</p>
                        <p className="font-bold">{completed.length}</p>
                      </div>
                    </div>
                    {actionResult.plans.length ? (
                      <ul className="divide-line divide-y">
                        {[...actionResult.plans]
                          .sort(
                            (a, b) =>
                              Number(
                                isOverdue(
                                  b.status,
                                  b.due_date,
                                  operationalDate(),
                                ),
                              ) -
                              Number(
                                isOverdue(
                                  a.status,
                                  a.due_date,
                                  operationalDate(),
                                ),
                              ),
                          )
                          .slice(0, 5)
                          .map((plan) => (
                            <li className="p-4" key={plan.id}>
                              <Link
                                className="text-primary font-bold"
                                href={`/acoes/${plan.id}`}
                              >
                                {plan.title}
                              </Link>
                              <p className="text-ink-muted mt-1 text-xs">
                                {plan.responsible_name} ·{" "}
                                {formatDate(plan.due_date)} ·{" "}
                                {ACTION_STATUS_LABELS[plan.status]} ·{" "}
                                {ACTION_PRIORITY_LABELS[plan.priority]}
                              </p>
                            </li>
                          ))}
                      </ul>
                    ) : (
                      <div className="p-5">
                        <p className="text-ink-muted text-sm">
                          Nenhuma ação cadastrada para esta unidade.
                        </p>
                        <Link
                          className="text-primary mt-2 inline-block text-sm font-bold"
                          href={`/acoes/nova?unidade=${store.id}`}
                        >
                          Criar ação
                        </Link>
                      </div>
                    )}
                  </Card>
                );
              })()
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  As ações desta unidade estão indisponíveis no momento.
                </p>
              </Card>
            )}
          </section>
        </div>
        <div data-tab="visits">
          <section aria-labelledby="store-visits-title" className="mt-9">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold" id="store-visits-title">
                  Visitas
                </h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Planejamento e histórico do acompanhamento em campo.
                </p>
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <Link
                  className="text-primary"
                  href={`/visitas/nova?unidade=${store.id}`}
                >
                  Agendar visita
                </Link>
                <Link
                  className="text-primary"
                  href={`/visitas?unidade=${store.id}`}
                >
                  Ver todas
                </Link>
              </div>
            </div>
            {visitResult.success ? (
              (() => {
                const today = operationalDate();
                const upcoming = visitResult.visits.find(
                  (visit) =>
                    visit.status === "SCHEDULED" ||
                    visit.status === "IN_PROGRESS",
                );
                const inProgress = visitResult.visits.filter(
                  (visit) => visit.status === "IN_PROGRESS",
                ).length;
                const completed = visitResult.visits.filter(
                  (visit) => visit.status === "COMPLETED",
                ).length;
                return (
                  <Card className="overflow-hidden">
                    <div className="border-line grid grid-cols-3 border-b p-4 text-center text-sm">
                      <div>
                        <p className="text-ink-muted text-xs">Próxima</p>
                        <p className="font-bold">
                          {upcoming
                            ? formatDateTime(upcoming.scheduled_start_at)
                            : "—"}
                        </p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">Em andamento</p>
                        <p className="font-bold">{inProgress}</p>
                      </div>
                      <div>
                        <p className="text-ink-muted text-xs">Concluídas</p>
                        <p className="font-bold">{completed}</p>
                      </div>
                    </div>
                    {visitResult.visits.length ? (
                      <ul className="divide-line divide-y">
                        {visitResult.visits.slice(0, 5).map((visit) => (
                          <li className="p-4" key={visit.id}>
                            <Link
                              className="text-primary font-bold"
                              href={`/visitas/${visit.id}`}
                            >
                              {visit.visit_type_name_snapshot}
                            </Link>
                            <p className="text-ink-muted mt-1 text-xs">
                              {formatDateTime(visit.scheduled_start_at)} ·{" "}
                              {visit.responsible_name} ·{" "}
                              {VISIT_STATUS_LABELS[visit.status]}
                              {visitIsOverdue(visit)
                                ? " · Atrasada"
                                : visitIsToday(visit, today)
                                  ? " · Hoje"
                                  : ""}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="p-5">
                        <p className="text-ink-muted text-sm">
                          Nenhuma visita registrada para esta unidade.
                        </p>
                        <Link
                          className="text-primary mt-2 inline-block text-sm font-bold"
                          href={`/visitas/nova?unidade=${store.id}`}
                        >
                          Agendar visita
                        </Link>
                      </div>
                    )}
                  </Card>
                );
              })()
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  As visitas desta unidade estão indisponíveis no momento.
                </p>
              </Card>
            )}
          </section>
        </div>
        <div data-tab="maintenance">
          <section className="mt-9">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Manutenção</h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Ocorrências estruturais e acompanhamento de resolução.
                </p>
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <Link
                  className="text-primary"
                  href={`/manutencoes/nova?unidade=${store.id}`}
                >
                  Nova ocorrência
                </Link>
                <Link
                  className="text-primary"
                  href={`/manutencoes?unidade=${store.id}`}
                >
                  Ver todas
                </Link>
              </div>
            </div>
            {maintenanceResult.success ? (
              <Card className="overflow-hidden">
                <div className="border-line grid grid-cols-4 border-b p-4 text-center text-sm">
                  <div>
                    <p className="text-ink-muted text-xs">Abertas</p>
                    <p className="font-bold">
                      {
                        maintenanceResult.items.filter((item) =>
                          ["OPEN", "IN_PROGRESS", "WAITING"].includes(
                            item.status,
                          ),
                        ).length
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-xs">Atrasadas</p>
                    <p className="text-critical font-bold">
                      {
                        maintenanceResult.items.filter(maintenanceIsOverdue)
                          .length
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-xs">Custo em aberto</p>
                    <p className="font-bold">
                      R${" "}
                      {maintenanceResult.items
                        .filter(
                          (item) =>
                            item.status !== "COMPLETED" &&
                            item.status !== "CANCELED",
                        )
                        .reduce(
                          (sum, item) => sum + (item.estimated_cost ?? 0),
                          0,
                        )
                        .toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-xs">Última concluída</p>
                    <p className="font-bold">
                      {maintenanceResult.items.find(
                        (item) => item.status === "COMPLETED",
                      )?.title ?? "—"}
                    </p>
                  </div>
                </div>
                {maintenanceResult.items.slice(0, 5).map((item) => (
                  <Link
                    className="border-line hover:bg-surface-muted block border-b p-4"
                    href={`/manutencoes/${item.id}`}
                    key={item.id}
                  >
                    <p className="text-primary font-bold">{item.title}</p>
                    <p className="text-ink-muted mt-1 text-xs">
                      {item.maintenance_type_name_snapshot} ·{" "}
                      {MAINTENANCE_PRIORITY_LABELS[item.priority]} ·{" "}
                      {MAINTENANCE_STATUS_LABELS[item.status]}
                      {maintenanceIsOverdue(item) ? " · Atrasada" : ""}
                    </p>
                  </Link>
                ))}
              </Card>
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  As ocorrências de manutenção estão indisponíveis no momento.
                </p>
              </Card>
            )}
          </section>
        </div>
        <div data-tab="documents">
          <section className="mt-9">
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Documentos</h2>
                <p className="text-ink-muted mt-1 text-sm">
                  Documentos gerais, validade e evidências desta unidade.
                </p>
              </div>
              <div className="flex gap-3 text-xs font-bold">
                <Link
                  className="text-primary"
                  href={`/documentos/novo?unidade=${store.id}`}
                >
                  Adicionar documento
                </Link>
                <Link
                  className="text-primary"
                  href={`/documentos?unidade=${store.id}`}
                >
                  Ver todos
                </Link>
              </div>
            </div>
            {documentsResult.success ? (
              <Card className="overflow-hidden">
                <div className="border-line grid grid-cols-3 border-b p-4 text-center text-sm">
                  <div>
                    <p className="text-ink-muted text-xs">Ativos</p>
                    <p className="font-bold">{documentsResult.items.length}</p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-xs">Vencidos</p>
                    <p className="text-critical font-bold">
                      {
                        documentsResult.items.filter(
                          (item) =>
                            documentValidity(item, documentsResult.today) ===
                            "expired",
                        ).length
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted text-xs">Vencem em breve</p>
                    <p className="text-attention font-bold">
                      {
                        documentsResult.items.filter(
                          (item) =>
                            documentValidity(item, documentsResult.today) ===
                            "soon",
                        ).length
                      }
                    </p>
                  </div>
                </div>
                {documentsResult.items.slice(0, 5).map((item) => (
                  <Link
                    className="border-line hover:bg-surface-muted block border-b p-4"
                    href={`/documentos/${item.id}`}
                    key={item.id}
                  >
                    <p className="text-primary font-bold">{item.title}</p>
                    <p className="text-ink-muted mt-1 text-xs">
                      {item.document_category_name_snapshot ?? "Sem categoria"}{" "}
                      · {item.expires_on ?? "Sem validade"}
                    </p>
                  </Link>
                ))}
              </Card>
            ) : (
              <Card className="p-5">
                <p className="text-ink-muted text-sm">
                  Os documentos desta unidade estão indisponíveis no momento.
                </p>
              </Card>
            )}
          </section>
        </div>
      </StoreDetailTabs>
    </PageContainer>
  );
}
