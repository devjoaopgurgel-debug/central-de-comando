import { SlidersHorizontal } from "lucide-react";
import type { ReactNode } from "react";

type FilterBarProps = {
  actions?: ReactNode;
  children: ReactNode;
  resultLabel?: string;
};

export function FilterBar({ actions, children, resultLabel }: FilterBarProps) {
  return (
    <section
      aria-label="Filtros"
      className="border-line border-y bg-[#ece8df] px-4 py-4 sm:px-5"
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className="text-ink-muted flex items-center gap-2 text-xs font-bold">
          <SlidersHorizontal aria-hidden="true" className="size-3.5" />
          Filtros
          {resultLabel ? (
            <span className="font-normal text-[#8a8b85]">· {resultLabel}</span>
          ) : null}
        </div>
        {actions}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.5fr)_minmax(150px,0.8fr)_minmax(150px,0.8fr)_auto] lg:items-end">
        {children}
      </div>
    </section>
  );
}
