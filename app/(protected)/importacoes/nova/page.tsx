import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { DownloadImportTemplate } from "@/modules/commercial/ui/download-import-template";
import { ImportWizard } from "@/modules/commercial/ui/import-wizard";

export const metadata: Metadata = { title: "Nova importação" };

export default function NewImportPage() {
  return (
    <PageContainer size="wide">
      <PageHeader
        actions={<DownloadImportTemplate />}
        description="Baixe o modelo oficial ou use sua própria planilha: o mapeamento continua flexível. Depois, confirme as colunas e revise as linhas antes de gravar os dados comerciais."
        eyebrow="Comercial"
        title="Nova importação"
      />
      <ImportWizard />
    </PageContainer>
  );
}
