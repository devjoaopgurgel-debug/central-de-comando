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
        description="Selecione a planilha comercial que deseja importar."
        eyebrow="Comercial"
        title="Enviar planilha"
      />
      <ImportWizard />
    </PageContainer>
  );
}
