import Link from "next/link";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import {
  listSupplierCategories,
  listSuppliers,
} from "@/services/suppliers/suppliers.service";
export default async function SuppliersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const p = await searchParams;
  const [result, categories] = await Promise.all([
    listSuppliers({
      q: p.busca,
      categoryId: p.categoria,
      state: p.uf,
      status: p.status as "active" | "inactive" | "all",
    }),
    listSupplierCategories(),
  ]);
  const items = result.success ? result.items : [];
  const hasFilters = Boolean(
    p.busca || p.categoria || p.uf || (p.status && p.status !== "active"),
  );
  return (
    <PageContainer size="wide">
      <PageHeader
        eyebrow="Rede"
        title="Fornecedores"
        description="Centralize prestadores, contatos e o histórico de uso na rede."
        actions={
          <Link
            className="rounded-control bg-accent px-4 py-2 text-sm font-bold text-white"
            href="/fornecedores/novo"
          >
            Novo fornecedor
          </Link>
        }
      />
      <form className="border-line bg-surface mt-6 grid gap-3 border p-4 md:grid-cols-4">
        <input
          className="rounded-control border-line min-h-10 border px-3"
          defaultValue={p.busca}
          name="busca"
          placeholder="Buscar fornecedor"
        />
        <select
          className="rounded-control border-line min-h-10 border px-3"
          defaultValue={p.categoria}
          name="categoria"
        >
          <option value="">Todas as categorias</option>
          {categories.success &&
            categories.records.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </select>
        <input
          className="rounded-control border-line min-h-10 border px-3"
          defaultValue={p.uf}
          maxLength={2}
          name="uf"
          placeholder="UF"
        />
        <select
          className="rounded-control border-line min-h-10 border px-3"
          defaultValue={p.status ?? "active"}
          name="status"
        >
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
          <option value="all">Todos</option>
        </select>
        <button className="rounded-control border-line min-h-10 border font-bold md:col-span-4">
          Aplicar filtros
        </button>
        {hasFilters ? (
          <Link className="text-primary text-center text-xs font-bold md:col-span-4" href="/fornecedores">
            Limpar filtros
          </Link>
        ) : null}
      </form>
      <div className="mt-5 grid gap-2">
        {items.length ? (
          items.map((item) => (
            <Link
              className="border-line bg-surface hover:border-accent grid gap-1 border p-4 sm:grid-cols-3"
              href={`/fornecedores/${item.id}`}
              key={item.id}
            >
              <b>{item.name}</b>
              <span className="text-ink-muted text-sm">
                {item.supplier_category_name_snapshot ?? "Sem categoria"} ·{" "}
                {item.contact_name ?? "Sem contato"}
              </span>
              <span className="text-ink-muted text-sm">
                {item.phone ?? "Sem telefone"} ·{" "}
                {item.city && item.state
                  ? `${item.city}/${item.state}`
                  : "Sem localização"}{" "}
                · {item.is_active ? "Ativo" : "Inativo"}
              </span>
            </Link>
          ))
        ) : (
          <p className="text-ink-muted py-10">
            Nenhum fornecedor cadastrado. Cadastre prestadores e empresas
            utilizados pela rede para centralizar contatos e facilitar a
            manutenção das unidades.
          </p>
        )}
      </div>
    </PageContainer>
  );
}
