"use client";

import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  buildCommercialImportTemplateSheets,
  COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME,
} from "@/modules/commercial/domain/commercial-import-template";

export function DownloadImportTemplate({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [downloading, setDownloading] = useState(false);

  async function downloadTemplate() {
    setDownloading(true);
    try {
      const { default: writeXlsxFile } =
        await import("write-excel-file/browser");
      await writeXlsxFile(buildCommercialImportTemplateSheets()).toFile(
        COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME,
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Button
      disabled={downloading}
      icon={
        downloading ? (
          <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <Download aria-hidden="true" className="size-4" />
        )
      }
      onClick={() => void downloadTemplate()}
      size={compact ? "compact" : "default"}
      variant="secondary"
    >
      {downloading ? "Gerando modelo…" : "Baixar modelo oficial"}
    </Button>
  );
}
