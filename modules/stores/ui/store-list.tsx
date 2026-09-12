import { ArrowRight, Building2, MapPin, UserRound } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Store } from "@/modules/stores/domain/store";
import {
  STORE_STATUS_META,
  STORE_UNIT_TYPE_LABELS,
} from "@/modules/stores/domain/store";
import { formatDateTime } from "@/utils/format";

export function StoreList({
  filtered,
  stores,
}: {
  filtered: boolean;
  stores: Store[];
}) {
  if (stores.length === 0) {
    return (
      <EmptyState
        action={
          filtered ? (
            <Link
              className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center border px-3 text-xs font-semibold transition-colors"
              href="/unidades"
            >
              Limpar filtros
            </Link>
          ) : undefined
        }
        description={
          filtered
            ? "Ajuste os critérios ou limpe os filtros para ampliar os resultados."
            : "A tabela está disponível, mas ainda não possui registros. Execute o seed de desenvolvimento."
        }
        title={
          filtered ? "Nenhuma unidade encontrada" : "Cadastro de unidades vazio"
        }
      />
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-line border-b bg-[#f5f2ec]">
              {[
                "Código",
                "Unidade",
                "Cidade",
                "Gerente",
                "Tipo",
                "Status",
                "Atualizado",
                "",
              ].map((label) => (
                <th
                  className="text-ink-muted px-4 py-3 text-[10px] font-extrabold tracking-[0.08em] whitespace-nowrap uppercase first:pl-5 last:pr-5"
                  key={label || "action"}
                  scope="col"
                >
                  {label || <span className="sr-only">Ação</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => {
              const status = STORE_STATUS_META[store.status];

              return (
                <tr
                  className="border-line hover:bg-primary-soft/30 border-b transition-colors last:border-b-0"
                  key={store.id}
                >
                  <td className="px-4 py-4 pl-5 font-mono text-[11px] font-medium whitespace-nowrap">
                    {store.code}
                  </td>
                  <td className="px-4 py-4 text-sm font-bold whitespace-nowrap">
                    {store.name}
                  </td>
                  <td className="text-ink-muted px-4 py-4 text-xs whitespace-nowrap">
                    {store.city}/{store.state}
                  </td>
                  <td className="text-ink-muted px-4 py-4 text-xs whitespace-nowrap">
                    {store.manager_name}
                  </td>
                  <td className="text-ink-muted px-4 py-4 text-xs whitespace-nowrap">
                    {STORE_UNIT_TYPE_LABELS[store.unit_type]}
                  </td>
                  <td className="px-4 py-4">
                    <StatusBadge label={status.label} tone={status.tone} />
                  </td>
                  <td className="text-ink-muted px-4 py-4 text-[11px] whitespace-nowrap">
                    {formatDateTime(store.updated_at)}
                  </td>
                  <td className="px-4 py-4 pr-5 text-right">
                    <Link
                      aria-label={`Abrir ${store.code} — ${store.name}`}
                      className="text-primary hover:text-primary-hover inline-flex items-center gap-1 text-xs font-bold"
                      href={`/unidades/${store.id}`}
                    >
                      Abrir
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-line divide-y md:hidden">
        {stores.map((store) => {
          const status = STORE_STATUS_META[store.status];

          return (
            <article className="p-4" key={store.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="bg-primary-soft text-primary grid size-9 shrink-0 place-items-center rounded-full">
                    <Building2 aria-hidden="true" className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] font-medium">
                      {store.code}
                    </p>
                    <h2 className="mt-0.5 truncate text-sm font-bold">
                      {store.name}
                    </h2>
                  </div>
                </div>
                <StatusBadge label={status.label} tone={status.tone} />
              </div>

              <dl className="text-ink-muted mt-4 grid gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="size-3.5" />
                  <dt className="sr-only">Cidade</dt>
                  <dd>
                    {store.city}/{store.state} ·{" "}
                    {STORE_UNIT_TYPE_LABELS[store.unit_type]}
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <UserRound aria-hidden="true" className="size-3.5" />
                  <dt className="sr-only">Gerente</dt>
                  <dd>{store.manager_name}</dd>
                </div>
              </dl>

              <div className="border-line mt-4 flex items-center justify-between border-t pt-3">
                <p className="text-ink-muted text-[10px]">
                  Atualizada {formatDateTime(store.updated_at)}
                </p>
                <Link
                  className="text-primary inline-flex items-center gap-1 text-xs font-bold"
                  href={`/unidades/${store.id}`}
                >
                  Abrir
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
