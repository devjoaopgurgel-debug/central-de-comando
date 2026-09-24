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
import {
  AUDIT_STATUS_LABELS,
  auditComplianceIndex,
  auditNonComplianceCount,
  auditProgress,
} from "@/modules/audits/domain/audit";
import {
  listAudits,
  listChecklistTemplates,
} from "@/services/audits/audits.service";
import { listStores } from "@/services/stores/store.service";
import { formatDate } from "@/utils/format";
export default async function AuditsPage({
  searchParams,
}: {
  searchParams: Promise<{
    unidade?: string;
    status?: string;
    checklist?: string;
    q?: string;
    de?: string;
    ate?: string;
  }>;
}) {
  const p = await searchParams;
  const [result, stores, templates] = await Promise.all([
    listAudits({
      checklistId: p.checklist,
      from: p.de,
      q: p.q,
      status: p.status,
      storeId: p.unidade,
      to: p.ate,
    }),
    listStores(),
    listChecklistTemplates(),
  ]);
  const filtered = Boolean(p.unidade || p.status || p.checklist || p.q || p.de || p.ate);
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <Link
            className="rounded-control border-accent bg-accent inline-flex min-h-10 items-center gap-2 border px-4 text-sm font-semibold text-white"
            href="/auditorias/nova"
          >
            <Plus className="size-4" />
            Nova auditoria
          </Link>
        }
        description="Acompanhe verificações operacionais e não conformidades das unidades."
        eyebrow="Operação"
        title="Auditorias"
      />
      {result.success ? (
        <>
          <div className="mt-6">
            <FilterBar
              actions={filtered ? <Link className="text-primary inline-flex min-h-8 items-center gap-1 text-xs font-bold" href="/auditorias"><FilterX className="size-3.5" />Limpar</Link> : undefined}
              resultLabel={`${result.audits.length} auditoria(s)`}
            >
              <form className="contents" method="get">
                <Input defaultValue={p.q} id="q" label="Buscar" name="q" placeholder="Checklist ou responsável" type="search" />
                <Select defaultValue={p.unidade ?? ""} id="unidade" label="Unidade" name="unidade"><option value="">Todas</option>{stores.success ? stores.stores.map((store) => <option key={store.id} value={store.id}>{store.code} · {store.name}</option>) : null}</Select>
                <Select defaultValue={p.status ?? ""} id="status" label="Status" name="status"><option value="">Todos</option>{Object.entries(AUDIT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
                <details className="border-line self-end border px-3 py-2 text-xs font-bold">
                  <summary className="cursor-pointer">Mais filtros</summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <Select defaultValue={p.checklist ?? ""} id="checklist" label="Checklist" name="checklist"><option value="">Todos</option>{templates.success ? templates.templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>) : null}</Select>
                    <Input defaultValue={p.de} id="de" label="De" name="de" type="date" />
                    <Input defaultValue={p.ate} id="ate" label="Até" name="ate" type="date" />
                  </div>
                </details>
                <Button className="self-end" icon={<Search className="size-4" />} type="submit">Aplicar</Button>
              </form>
            </FilterBar>
          </div>
          {result.audits.length ? (
            <Card className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[850px] text-sm">
                <thead className="bg-surface-subtle text-left text-xs">
                  <tr>
                    <th className="p-3">Data</th>
                    <th>Unidade</th>
                    <th>Checklist</th>
                    <th>Responsável</th>
                    <th>Status</th>
                    <th>Progresso</th>
                    <th>Não conformes</th>
                    <th>Índice</th>
                  </tr>
                </thead>
                <tbody className="divide-line divide-y">
                  {result.audits.map((a) => {
                    const progress = auditProgress(a.items);
                    const index = auditComplianceIndex(a.items);
                    return (
                      <tr key={a.id}>
                        <td className="p-3">
                          <Link
                            className="text-primary font-bold"
                            href={`/auditorias/${a.id}`}
                          >
                            {formatDate(a.audit_date)}
                          </Link>
                        </td>
                        <td>{a.store?.code}</td>
                        <td>{a.template_name_snapshot}</td>
                        <td>{a.responsible_name}</td>
                        <td>{AUDIT_STATUS_LABELS[a.status]}</td>
                        <td>
                          {progress.answered}/{progress.total}
                        </td>
                        <td>{auditNonComplianceCount(a.items)}</td>
                        <td>
                          {index === null ? "—" : `${Math.round(index * 100)}%`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
          ) : (
            <Card className="mt-7">
              <EmptyState
                action={
                  <Link
                    className="rounded-control bg-accent px-4 py-2 text-sm font-semibold text-white"
                    href="/auditorias/nova"
                  >
                    Nova auditoria
                  </Link>
                }
                description="Use checklists para verificar e acompanhar a operação das unidades."
                title="Nenhuma auditoria registrada."
              />
            </Card>
          )}
        </>
      ) : null}
    </PageContainer>
  );
}
