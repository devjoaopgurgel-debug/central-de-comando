import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import type { DataImport } from "@/modules/commercial/domain/data-import";
import { formatDateTime } from "@/utils/format";

import { ImportStatusBadge } from "@/modules/commercial/ui/import-status-badge";
import { RecordDeleteDialog } from "@/modules/history/ui/record-delete-dialog";

export function ImportHistory({ imports }: { imports: readonly DataImport[] }) {
  if (!imports.length) {
    return (
      <TableContainer>
        <EmptyState
          action={
            <Link
              className="rounded-control border-accent bg-accent hover:bg-accent-hover inline-flex min-h-10 items-center px-4 text-sm font-semibold text-white transition-colors"
              href="/importacoes/nova"
            >
              Nova importação
            </Link>
          }
          description="Importe sua primeira planilha comercial para começar a acompanhar os indicadores da rede."
          title="Nenhuma importação realizada"
        />
      </TableContainer>
    );
  }

  return (
    <>
      <div className="hidden md:block">
        <TableContainer>
          <Table>
            <thead>
              <tr>
                <TableHead>Arquivo</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Linhas</TableHead>
                <TableHead>Importadas</TableHead>
                <TableHead>Atualizadas</TableHead>
                <TableHead>Com problema</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ação</TableHead>
              </tr>
            </thead>
            <tbody>
              {imports.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-semibold">
                    {item.original_file_name}
                  </TableCell>
                  <TableCell className="text-ink-muted text-xs">
                    {formatDateTime(item.created_at)}
                  </TableCell>
                  <TableCell data-numeric>{item.total_rows}</TableCell>
                  <TableCell data-numeric>{item.inserted_rows}</TableCell>
                  <TableCell data-numeric>{item.updated_rows}</TableCell>
                  <TableCell data-numeric>{item.rejected_rows}</TableCell>
                  <TableCell>
                    <ImportStatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Link
                        className="text-primary hover:text-primary-hover inline-flex items-center gap-1 text-xs font-bold"
                        href={`/importacoes/${item.id}`}
                      >
                        Ver detalhes{" "}
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                      <RecordDeleteDialog entityType="data_import" id={item.id} name={item.original_file_name} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
        </TableContainer>
      </div>
      <div className="grid gap-3 md:hidden">
        {imports.map((item) => (
          <article className="rounded-panel border-line bg-surface shadow-low border p-4" key={item.id}>
            <Link className="block" href={`/importacoes/${item.id}`}>
            <div className="flex items-start justify-between gap-3">
              <p className="text-ink min-w-0 truncate text-sm font-bold">
                {item.original_file_name}
              </p>
              <ImportStatusBadge status={item.status} />
            </div>
            <p className="text-ink-muted mt-1 text-xs">
              {formatDateTime(item.created_at)}
            </p>
            <dl className="border-line mt-4 grid grid-cols-2 gap-3 border-t pt-3 text-xs">
              <div>
                <dt className="text-ink-muted">Linhas</dt>
                <dd className="text-ink mt-0.5 font-bold" data-numeric>
                  {item.total_rows}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Com problema</dt>
                <dd className="text-ink mt-0.5 font-bold" data-numeric>
                  {item.rejected_rows}
                </dd>
              </div>
            </dl>
            </Link>
            <div className="mt-4 flex justify-end">
              <RecordDeleteDialog entityType="data_import" id={item.id} name={item.original_file_name} />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
