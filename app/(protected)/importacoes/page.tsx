import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { PageHeader } from "@/components/ui/page-header";
import { ImportHistory } from "@/modules/commercial/ui/import-history";
import { DownloadImportTemplate } from "@/modules/commercial/ui/download-import-template";
import { listDataImports } from "@/services/commercial/data-imports.service";

export const metadata: Metadata = { title: "Importações" };

export default async function ImportsPage() {
  const result = await listDataImports();

  return (
    <PageContainer size="wide">
      <PageHeader
        actions={
          <>
            <DownloadImportTemplate />
            <Link
              className="rounded-control border-accent bg-accent hover:bg-accent-hover inline-flex min-h-10 items-center gap-2 border px-4 py-2 text-sm font-semibold text-white transition-colors"
              href="/importacoes/nova"
            >
              <Plus aria-hidden="true" className="size-4" /> Nova importação
            </Link>
          </>
        }
        description="Atualize os dados comerciais da rede usando uma planilha."
        eyebrow="Comercial"
        title="Importações"
      />
      <div className="mt-7">
        {result.success ? (
          <ImportHistory imports={result.imports} />
        ) : (
          <Card>
            <ErrorState
              action={
                <Link
                  className="rounded-control border-line bg-surface text-ink shadow-low hover:border-primary inline-flex min-h-8 items-center border px-3 text-xs font-semibold transition-colors"
                  href="/importacoes"
                >
                  Tentar novamente
                </Link>
              }
              description={result.message}
              title="Histórico indisponível"
            />
          </Card>
        )}
      </div>
    </PageContainer>
  );
}
