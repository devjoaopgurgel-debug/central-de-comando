import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { documentValidity } from "@/modules/documents/domain/document";
import {
  listDocumentCategories,
  listDocuments,
} from "@/services/documents/documents.service";
import { listStores } from "@/services/stores/store.service";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const filters = {
    q: params.busca,
    storeId: params.unidade,
    categoryId: params.categoria,
    type: params.tipo,
    status: (params.status === "arquivados"
      ? "archived"
      : params.status === "todos"
        ? "all"
        : "active") as "active" | "all" | "archived",
    validity: params.validade as
      "expired" | "soon" | "valid" | "without_expiry" | undefined,
  };
  const [result, categories, stores] = await Promise.all([
    listDocuments(filters),
    listDocumentCategories(),
    listStores(),
  ]);
  const items = result.success ? result.items : [];
  const hasFilters = Boolean(
    params.busca ||
      params.unidade ||
      params.categoria ||
      params.tipo ||
      params.validade ||
      (params.status && params.status !== "ativos"),
  );
  const today = result.success
    ? result.today
    : new Date().toISOString().slice(0, 10);
  return (
    <PageContainer size="wide">
      <PageHeader
        eyebrow="Rede"
        title="Documentos"
        description="Documentos gerais e evidências operacionais da rede."
        actions={
          <Link
            className="rounded-control bg-accent min-h-10 px-4 py-2 text-sm font-bold text-white"
            href="/documentos/novo"
          >
            Adicionar documento
          </Link>
        }
      />
      <form className="border-line bg-surface mt-6 grid gap-3 border p-4 md:grid-cols-4">
        <input
          className="rounded-control border-line min-h-10 border px-3 text-sm"
          defaultValue={params.busca}
          name="busca"
          placeholder="Buscar documento ou unidade"
        />
        <select
          className="rounded-control border-line min-h-10 border px-3 text-sm"
          defaultValue={params.unidade}
          name="unidade"
        >
          <option value="">Todas as unidades</option>
          {stores.success &&
            stores.stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.code} · {store.name}
              </option>
            ))}
        </select>
        <select
          className="rounded-control border-line min-h-10 border px-3 text-sm"
          defaultValue={params.categoria}
          name="categoria"
        >
          <option value="">Todas as categorias</option>
          {categories.success &&
            categories.records.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
        <select
          className="rounded-control border-line min-h-10 border px-3 text-sm"
          defaultValue={params.status ?? "ativos"}
          name="status"
        >
          <option value="ativos">Ativos</option>
          <option value="arquivados">Arquivados</option>
          <option value="todos">Todos</option>
        </select>
        <details className="border-line border px-3 py-2 text-xs font-bold md:col-span-2">
          <summary className="cursor-pointer">Mais filtros</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <select className="rounded-control border-line min-h-10 border px-3 text-sm" defaultValue={params.tipo} name="tipo"><option value="">Todos os tipos</option>{["pdf", "png", "jpg", "jpeg", "webp", "xls", "xlsx", "doc", "docx"].map((type) => <option key={type}>{type.toUpperCase()}</option>)}</select>
            <select className="rounded-control border-line min-h-10 border px-3 text-sm" defaultValue={params.validade} name="validade"><option value="">Qualquer validade</option><option value="expired">Vencidos</option><option value="soon">Vencem em 30 dias</option><option value="valid">Válidos</option><option value="without_expiry">Sem validade</option></select>
          </div>
        </details>
        <button
          className="rounded-control border-line min-h-10 border px-4 text-sm font-bold md:col-span-4"
          type="submit"
        >
          Aplicar filtros
        </button>
        {hasFilters ? (
          <Link className="text-primary text-center text-xs font-bold md:col-span-4" href="/documentos">
            Limpar filtros
          </Link>
        ) : null}
      </form>
      <div className="mt-5 grid gap-3">
        {items.length ? (
          items.map((item) => {
            const validity = documentValidity(item, today);
            return (
              <Link
                className="border-line bg-surface hover:border-accent grid gap-2 border p-4 transition-colors sm:grid-cols-[minmax(0,1fr)_auto_auto]"
                href={`/documentos/${item.id}`}
                key={item.id}
              >
                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="text-ink-muted mt-1 text-sm">
                    {item.store.code} · {item.store.name} ·{" "}
                    {item.document_category_name_snapshot ?? "Sem categoria"}
                  </p>
                  <p className="text-ink-muted text-xs">
                    {item.original_file_name}
                  </p>
                </div>
                <span className="text-ink-muted text-sm">
                  {item.document_date ?? "Sem data"}
                </span>
                <span
                  className={
                    validity === "expired"
                      ? "text-danger text-sm font-bold"
                      : validity === "soon"
                        ? "text-attention text-sm font-bold"
                        : "text-ink-muted text-sm"
                  }
                >
                  {item.is_archived
                    ? "Arquivado"
                    : validity === "expired"
                      ? "Vencido"
                      : validity === "soon"
                        ? "Vence em breve"
                        : (item.expires_on ?? "Sem validade")}
                </span>
              </Link>
            );
          })
        ) : (
          <p className="text-ink-muted py-10 text-sm">
            Nenhum documento encontrado para os filtros selecionados.
          </p>
        )}
      </div>
    </PageContainer>
  );
}
