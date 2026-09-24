import { describe, expect, it } from "vitest";
import readXlsxFile from "read-excel-file/node";
import writeXlsxFile from "write-excel-file/node";

import {
  buildCommercialImportTemplateSheets,
  COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME,
  COMMERCIAL_IMPORT_TEMPLATE_HEADERS,
} from "@/modules/commercial/domain/commercial-import-template";

describe("modelo oficial de importação comercial", () => {
  it("mantém o nome de arquivo, os cabeçalhos e a ordem contratados", () => {
    const sheets = buildCommercialImportTemplateSheets();

    expect(COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME).toBe(
      "modelo-importacao-comercial.xlsx",
    );
    expect(sheets[0]?.sheet).toBe("Dados");
    expect(sheets[0]?.data[0]?.map((cell) => cell?.value)).toEqual(
      COMMERCIAL_IMPORT_TEMPLATE_HEADERS,
    );
  });

  it("não inclui métricas de exemplo e documenta os campos obrigatórios", () => {
    const sheets = buildCommercialImportTemplateSheets();
    const guidance = sheets[1]?.data.flat().map((cell) => String(cell?.value));

    expect(sheets[0]?.data).toHaveLength(1);
    expect(guidance).toContain(
      "Unidade, Data e Venda são obrigatórios. Os demais campos são opcionais.",
    );
    expect(guidance).toContain("Quantidade de clientes atendidos.");
    expect(guidance).toContain("Valor médio gasto por cliente.");
    expect(guidance).toContain("Venda do mesmo período do ano anterior.");
  });

  it("gera uma primeira aba que o leitor XLSX atual consegue abrir", async () => {
    const file = await writeXlsxFile(
      buildCommercialImportTemplateSheets(),
    ).toBuffer();
    const sheets = await readXlsxFile(file);
    const importSheet = sheets.find((sheet) => sheet.sheet === "Dados");

    expect(importSheet?.data[0]).toEqual([
      ...COMMERCIAL_IMPORT_TEMPLATE_HEADERS,
    ]);
  });
});
