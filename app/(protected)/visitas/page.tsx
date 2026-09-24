import { CalendarPlus, FilterX, Search } from "lucide-react";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterBar } from "@/components/ui/filter-bar";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { listResponsibles } from "@/services/registries/general-registries.service";
import { listStores } from "@/services/stores/store.service";
import { listFieldVisits, listVisitTypes } from "@/services/visits/field-visits.service";
import { VISIT_STATUS_LABELS, visitIsOverdue, visitIsToday, visitStatusTone } from "@/modules/visits/domain/field-visit";
import { operationalDate } from "@/modules/commercial/analytics/periods";
import { formatDateTime } from "@/utils/format";

export default async function VisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ fim?: string; inicio?: string; q?: string; responsavel?: string; status?: string; tipo?: string; unidade?: string }>;
}) {
  const p = await searchParams;
  const [result, stores, types, responsibles] = await Promise.all([
    listFieldVisits({ end: p.fim, q: p.q, responsible: p.responsavel, start: p.inicio, status: p.status, storeId: p.unidade, typeId: p.tipo }),
    listStores(), listVisitTypes(), listResponsibles(),
  ]);
  const filtered = Boolean(p.fim || p.inicio || p.q || p.responsavel || p.status || p.tipo || p.unidade);
  const today = operationalDate();
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={<Link className="rounded-control bg-accent hover:bg-accent-hover inline-flex min-h-10 items-center gap-2 px-4 text-sm font-bold text-white transition-colors" href="/visitas/nova"><CalendarPlus className="size-4" />Agendar visita</Link>}
        description="Planeje as visitas de campo e acompanhe o que precisa acontecer depois de cada ida à unidade."
        eyebrow="Operação"
        title="Visitas"
      />
      {result.success ? <>
        <div className="mt-6"><FilterBar actions={filtered ? <Link className="text-primary inline-flex min-h-8 items-center gap-1 text-xs font-bold" href="/visitas"><FilterX className="size-3.5" />Limpar</Link> : undefined} resultLabel={`${result.visits.length} visita(s)`}>
          <form className="contents" method="get">
            <Input defaultValue={p.q} id="q" label="Buscar" name="q" placeholder="Unidade, tipo, responsável ou objetivo" type="search" />
            <Select defaultValue={p.unidade ?? ""} id="unidade" label="Unidade" name="unidade"><option value="">Todas</option>{stores.success ? stores.stores.map((store) => <option key={store.id} value={store.id}>{store.code} · {store.name}</option>) : null}</Select>
            <Select defaultValue={p.status ?? ""} id="status" label="Status" name="status"><option value="">Todos</option>{Object.entries(VISIT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
            <details className="border-line self-end border px-3 py-2 text-xs font-bold"><summary className="cursor-pointer">Mais filtros</summary><div className="mt-3 grid gap-3 sm:grid-cols-2"><Select defaultValue={p.tipo ?? ""} id="tipo" label="Tipo" name="tipo"><option value="">Todos</option>{types.success ? types.records.map((type) => <option key={type.id} value={type.id}>{type.name}</option>) : null}</Select><Select defaultValue={p.responsavel ?? ""} id="responsavel" label="Responsável" name="responsavel"><option value="">Todos</option>{responsibles.success ? responsibles.records.map((person) => <option key={person.id} value={person.name}>{person.name}</option>) : null}</Select><Input defaultValue={p.inicio} id="inicio" label="De" name="inicio" type="date" /><Input defaultValue={p.fim} id="fim" label="Até" name="fim" type="date" /></div></details>
            <button className="rounded-control bg-primary self-end min-h-10 px-4 text-sm font-bold text-white" type="submit"><Search aria-hidden="true" className="mr-2 inline size-4" />Aplicar</button>
          </form>
        </FilterBar></div>
        <Card className="mt-4 overflow-x-auto">
          {result.visits.length ? <table className="w-full min-w-[780px] text-left"><thead className="bg-surface-subtle text-ink-muted text-xs"><tr><th>Data / hora</th><th>Unidade</th><th>Tipo</th><th>Responsável</th><th>Status</th></tr></thead><tbody>{result.visits.map((visit) => {
            const overdue = visitIsOverdue(visit); const isToday = visitIsToday(visit, today);
            return <tr className="border-line border-t" key={visit.id}><td className="p-4"><Link className="text-primary font-bold" href={`/visitas/${visit.id}`}>{formatDateTime(visit.scheduled_start_at)}</Link>{overdue ? <span className="text-critical mt-1 block text-xs font-bold">Atrasada</span> : isToday ? <span className="text-accent mt-1 block text-xs font-bold">Hoje</span> : null}</td><td className="p-4 text-sm">{visit.store.code} · {visit.store.name}</td><td className="p-4 text-sm">{visit.visit_type_name_snapshot}</td><td className="p-4 text-sm">{visit.responsible_name}</td><td className="p-4"><StatusBadge label={VISIT_STATUS_LABELS[visit.status]} tone={visitStatusTone(visit.status)} /></td></tr>;
          })}</tbody></table> : <EmptyState action={<Link className="rounded-control bg-accent inline-flex min-h-10 items-center px-4 text-sm font-bold text-white" href="/visitas/nova">Agendar visita</Link>} description="Planeje visitas às unidades e acompanhe o que precisa ser feito em campo." title="Nenhuma visita registrada." />}
        </Card>
      </> : <p className="text-critical mt-7">{result.message}</p>}
    </PageContainer>
  );
}
