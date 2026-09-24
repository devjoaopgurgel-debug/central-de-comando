import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { HistoryList } from "@/modules/history/ui/history-list";
import { HISTORY_ENTITY_LABELS, listChangeHistory, type HistoryEntityType } from "@/services/history/change-history.service";

export const metadata = { title: "Histórico" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ q?: string; tipo?: string; view?: string }> }) {
  const params = await searchParams;
  const view = params.view === "excluidos" ? "deleted" : "activity";
  const entityType = params.tipo && params.tipo in HISTORY_ENTITY_LABELS ? params.tipo as HistoryEntityType : undefined;
  const result = await listChangeHistory({ entityType, onlyDeleted: view === "deleted", q: params.q?.trim() });
  return <PageContainer>
    <PageHeader eyebrow="Mais e administração" title="Histórico" description="Consulte alterações, itens excluídos e restaure registros quando necessário." />
    <nav className="border-line mt-6 flex gap-4 border-b text-sm font-bold" aria-label="Visões do Histórico">
      <Link className={view === "activity" ? "border-primary text-primary border-b-2 pb-3" : "text-ink-muted pb-3"} href="/historico">Atividade</Link>
      <Link className={view === "deleted" ? "border-primary text-primary border-b-2 pb-3" : "text-ink-muted pb-3"} href="/historico?view=excluidos">Excluídos</Link>
    </nav>
    <form className="mt-5 grid gap-3 sm:grid-cols-[1fr_13rem_auto]" method="get">
      <input type="hidden" name="view" value={view === "deleted" ? "excluidos" : ""} />
      <input className="rounded-control border-line min-h-10 border px-3 text-sm" defaultValue={params.q} name="q" placeholder="Buscar no histórico" type="search" />
      <select className="rounded-control border-line min-h-10 border px-3 text-sm" defaultValue={entityType ?? ""} name="tipo"><option value="">Todos os tipos</option>{Object.entries(HISTORY_ENTITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      <button className="rounded-control bg-primary min-h-10 px-4 text-sm font-bold text-white">Filtrar</button>
    </form>
    <section className="mt-5">{result.success ? <HistoryList items={result.items} mode={view} /> : <p className="text-critical">{result.message}</p>}</section>
  </PageContainer>;
}
