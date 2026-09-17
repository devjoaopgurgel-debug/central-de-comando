import Link from "next/link";

import { periodPresets } from "@/modules/commercial/analytics/periods";
import type { Store } from "@/modules/stores/domain/store";

type AnalyticsFiltersProps = {
  endDate: string;
  ranking?: boolean;
  startDate: string;
  storeId?: string;
  stores?: Store[];
};

export function AnalyticsFilters({
  endDate,
  ranking = false,
  startDate,
  storeId,
  stores,
}: AnalyticsFiltersProps) {
  const pathname = ranking ? "/ranking" : "/indicadores";

  return (
    <div className="mt-6">
      <div className="flex flex-wrap gap-2">
        {periodPresets().map((period) => {
          const params = new URLSearchParams({
            fim: period.endDate,
            inicio: period.startDate,
          });
          if (!ranking && storeId) params.set("unidade", storeId);
          return (
            <Link
              className="rounded-control border-line bg-surface hover:bg-surface-muted min-h-8 border px-3 py-1.5 text-xs font-semibold"
              href={`${pathname}?${params.toString()}`}
              key={period.label}
            >
              {period.label}
            </Link>
          );
        })}
      </div>
      <form className="border-line bg-surface-muted mt-3 grid gap-3 border p-4 sm:grid-cols-4">
        <p className="text-ink-muted col-span-full text-xs font-semibold">
          Período personalizado
        </p>
        <label className="grid gap-1 text-xs font-semibold">
          Início
          <input
            className="rounded-control border-line bg-surface min-h-10 border px-3"
            defaultValue={startDate}
            name="inicio"
            type="date"
          />
        </label>
        <label className="grid gap-1 text-xs font-semibold">
          Fim
          <input
            className="rounded-control border-line bg-surface min-h-10 border px-3"
            defaultValue={endDate}
            name="fim"
            type="date"
          />
        </label>
        {!ranking ? (
          <label className="grid gap-1 text-xs font-semibold">
            Unidade
            <select
              className="rounded-control border-line bg-surface min-h-10 border px-3"
              defaultValue={storeId ?? ""}
              name="unidade"
            >
              <option value="">Todas as unidades</option>
              {stores?.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.code} · {store.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <button className="rounded-control border-accent bg-accent hover:bg-accent-hover min-h-10 self-end border px-4 text-sm font-semibold text-white">
          Aplicar filtros
        </button>
      </form>
    </div>
  );
}
