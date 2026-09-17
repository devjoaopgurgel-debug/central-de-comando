import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import { ImportStatusBadge } from "@/modules/commercial/ui/import-status-badge";
import { getDataImport } from "@/services/commercial/data-imports.service";
import { formatDateTime } from "@/utils/format";

export const metadata: Metadata = { title: "Detalhes da importação" };

export default async function ImportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getDataImport(id);
  if (!result.success && result.reason === "not_found") notFound();
  if (!result.success)
    return (
      <PageContainer size="wide">
        <Card>
          <ErrorState
            action={
              <Link
                className="text-primary text-xs font-bold"
                href="/importacoes"
              >
                Voltar para importações
              </Link>
            }
            description={result.message}
            title="Importação indisponível"
          />
        </Card>
      </PageContainer>
    );
  const { import: item, errors } = result;
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={<ImportStatusBadge status={item.status} />}
        description={item.original_file_name}
        eyebrow="Comercial"
        title="Detalhes da importação"
      />
      <dl className="border-line mt-7 grid gap-4 border-y py-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Arquivo", item.original_file_name],
          ["Tipo", "Métricas comerciais"],
          ["Início", formatDateTime(item.started_at)],
          [
            "Conclusão",
            item.completed_at
              ? formatDateTime(item.completed_at)
              : "Em processamento",
          ],
          ["Total", item.total_rows],
          ["Inseridas", item.inserted_rows],
          ["Atualizadas", item.updated_rows],
          ["Rejeitadas", item.rejected_rows],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-ink-muted text-[10px] font-bold tracking-wide uppercase">
              {label}
            </dt>
            <dd className="text-ink mt-1 text-sm font-semibold" data-numeric>
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {item.failure_message ? (
        <Card className="border-critical/30 mt-6 p-5">
          <p className="text-critical text-sm font-bold">
            {item.failure_message}
          </p>
        </Card>
      ) : null}
      {errors.length ? (
        <section className="mt-8">
          <h2 className="text-ink text-base font-bold">Linhas rejeitadas</h2>
          <p className="text-ink-muted mt-1 text-sm">
            Cada erro abaixo foi registrado com a importação confirmada.
          </p>
          <div className="mt-4">
            <TableContainer>
              <Table>
                <thead>
                  <tr>
                    <TableHead>Linha</TableHead>
                    <TableHead>Campo</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Problema</TableHead>
                  </tr>
                </thead>
                <tbody>
                  {errors.map((error) => (
                    <TableRow key={error.id}>
                      <TableCell data-numeric>{error.row_number}</TableCell>
                      <TableCell>{error.field_name ?? "Linha"}</TableCell>
                      <TableCell>{error.raw_value ?? "—"}</TableCell>
                      <TableCell className="text-critical">
                        {error.error_message}
                      </TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            </TableContainer>
          </div>
        </section>
      ) : (
        <Card className="mt-8 p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 aria-hidden="true" className="text-healthy size-5" />
            <div>
              <h2 className="text-sm font-bold">Nenhuma linha rejeitada</h2>
              <p className="text-ink-muted mt-1 text-xs">
                Todas as linhas confirmadas foram processadas sem erros de
                validação.
              </p>
            </div>
          </div>
        </Card>
      )}
    </PageContainer>
  );
}
