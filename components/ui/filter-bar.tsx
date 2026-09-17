"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";

type FilterBarProps = {
  actions?: ReactNode;
  children: ReactNode;
  resultLabel?: string;
};

export function FilterBar({ actions, children, resultLabel }: FilterBarProps) {
  const [open, setOpen] = useState(true);

  return (
    <section
      aria-label="Filtros"
      className="border-line bg-surface-muted border-y px-4 py-4 sm:px-5"
    >
      <div>
        <button
          aria-controls="filter-panel-content"
          aria-expanded={open}
          className="flex min-h-8 w-full items-center text-left"
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          <span className="text-ink-muted flex items-center gap-2 text-xs font-bold">
            <SlidersHorizontal aria-hidden="true" className="size-3.5" />
            Filtros
            {resultLabel ? (
              <span className="text-ink-subtle font-normal">· {resultLabel}</span>
            ) : null}
          </span>
        </button>
        <div
          className={`grid transition-[grid-template-rows,margin] duration-200 ease-out ${open ? "mt-3 grid-rows-[1fr]" : "mt-0 grid-rows-[0fr]"}`}
          id="filter-panel-content"
        >
          <div className="overflow-hidden">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(200px,1.3fr)_repeat(3,minmax(135px,0.75fr))_auto] lg:items-end">
              {children}
            </div>
          </div>
        </div>
        {actions ? (
          <div
            className={`grid transition-[grid-template-rows,margin,opacity] duration-200 ease-out ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"}`}
          >
            <div className="flex justify-end overflow-hidden">{actions}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
