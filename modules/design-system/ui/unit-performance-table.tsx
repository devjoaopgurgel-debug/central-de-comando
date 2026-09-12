import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  MoreHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { SHOWCASE_UNITS } from "@/modules/design-system/domain/showcase-data";
import { cn } from "@/utils/cn";

const trendPresentation = {
  down: { className: "text-critical", icon: ArrowDownRight, label: "Em queda" },
  flat: { className: "text-ink-muted", icon: Minus, label: "Estável" },
  up: { className: "text-healthy", icon: ArrowUpRight, label: "Em alta" },
} as const;

export function UnitPerformanceTable() {
  return (
    <div>
      <div className="hidden md:block">
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <TableHead className="w-10">
                  <input
                    aria-label="Selecionar todas as unidades"
                    className="accent-primary size-4"
                    type="checkbox"
                  />
                </TableHead>
                <TableHead>
                  <button
                    aria-label="Ordenar por unidade"
                    className="hover:text-ink flex items-center gap-1.5"
                    type="button"
                  >
                    Unidade
                    <ArrowDown aria-hidden="true" className="size-3" />
                  </button>
                </TableHead>
                <TableHead>Região</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead className="text-right">Desempenho</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Ações</span>
                </TableHead>
              </tr>
            </thead>
            <tbody>
              {SHOWCASE_UNITS.map((unit) => {
                const trend = trendPresentation[unit.trend];
                const TrendIcon = trend.icon;

                return (
                  <TableRow key={unit.code}>
                    <TableCell>
                      <input
                        aria-label={`Selecionar unidade ${unit.name}`}
                        className="accent-primary size-4"
                        type="checkbox"
                      />
                    </TableCell>
                    <TableCell>
                      <p className="font-bold">{unit.name}</p>
                      <p className="text-ink-muted mt-0.5 font-mono text-[10px]">
                        {unit.code}
                      </p>
                    </TableCell>
                    <TableCell className="text-ink-muted">
                      {unit.region}
                    </TableCell>
                    <TableCell>{unit.manager}</TableCell>
                    <TableCell className="text-right">
                      <span className="inline-flex items-center justify-end gap-2">
                        <span
                          className="font-mono text-xs font-medium"
                          data-numeric
                        >
                          {unit.performance}
                        </span>
                        <TrendIcon
                          aria-label={trend.label}
                          className={cn("size-3.5", trend.className)}
                        />
                      </span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={unit.statusLabel}
                        tone={unit.status}
                      />
                    </TableCell>
                    <TableCell>
                      <button
                        aria-label={`Ações da unidade ${unit.name}`}
                        className="rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink grid size-8 place-items-center"
                        type="button"
                      >
                        <MoreHorizontal aria-hidden="true" className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </tbody>
          </Table>
        </TableContainer>
      </div>

      <div className="grid gap-2 md:hidden">
        {SHOWCASE_UNITS.map((unit) => {
          const trend = trendPresentation[unit.trend];
          const TrendIcon = trend.icon;

          return (
            <article
              className="rounded-panel border-line bg-surface shadow-low border p-4"
              key={unit.code}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">{unit.name}</p>
                  <p className="text-ink-muted mt-0.5 text-[11px]">
                    {unit.code} · {unit.region}
                  </p>
                </div>
                <StatusBadge label={unit.statusLabel} tone={unit.status} />
              </div>
              <div className="border-line mt-4 flex items-end justify-between border-t pt-3">
                <div>
                  <p className="text-ink-muted text-[10px] font-bold tracking-wide uppercase">
                    Responsável
                  </p>
                  <p className="mt-1 text-xs">{unit.manager}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-medium">
                  {unit.performance}
                  <TrendIcon
                    aria-label={trend.label}
                    className={cn("size-3.5", trend.className)}
                  />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <div className="text-ink-muted mt-3 flex flex-col justify-between gap-3 text-xs sm:flex-row sm:items-center">
        <p>Mostrando 1–5 de 17 unidades</p>
        <div className="flex items-center gap-2">
          <Button
            aria-label="Página anterior"
            disabled
            size="compact"
            variant="secondary"
          >
            <ChevronLeft aria-hidden="true" className="size-3.5" />
          </Button>
          <span className="font-mono text-[11px]">Página 1 de 4</span>
          <Button
            aria-label="Próxima página"
            size="compact"
            variant="secondary"
          >
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
