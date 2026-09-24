import { describe, expect, it } from "vitest";
import readXlsxFile from "read-excel-file/node";
import writeXlsxFile from "write-excel-file/node";

import {
  detectImportColumnMapping,
  parseBrazilianMoney,
  parseCommercialDate,
  parseTransactionCount,
  previewCommercialImport,
} from "@/modules/commercial/application/parse-commercial-import";
import { IMPORT_FIELD_META } from "@/modules/commercial/domain/commercial-import";
import { parseCsv } from "@/modules/commercial/application/read-import-file";

const stores = [{ code: "UND-01", id: "store-1", name: "Loja Centro" }];
const headers = ["Código Unidade", "Data", "Faturamento", "TC"];
const mapping = detectImportColumnMapping(headers);

describe("importação comercial", () => {
  it("detecta aliases normalizando acentos, espaços e caixa", () => {
    expect(mapping).toMatchObject({
      metric_date: 1,
      revenue: 2,
      store: 0,
      transaction_count: 3,
    });
  });

  it("mantém Unidade, Data e Venda obrigatórias e os demais campos opcionais", () => {
    expect(IMPORT_FIELD_META.store.required).toBe(true);
    expect(IMPORT_FIELD_META.metric_date.required).toBe(true);
    expect(IMPORT_FIELD_META.revenue.required).toBe(true);
    expect(IMPORT_FIELD_META.revenue.label).toBe("Venda");
    for (const field of ["target_revenue", "revenue_last_year", "average_ticket", "transaction_count", "product_sales"] as const) {
      expect(IMPORT_FIELD_META[field].required).toBe(false);
    }
  });

  it("aceita valores BRL, decimais, vazio e preserva zero", () => {
    expect(parseBrazilianMoney("R$ 1.234,56")).toBe(1234.56);
    expect(parseBrazilianMoney("1234.56")).toBe(1234.56);
    expect(parseBrazilianMoney("1234,56")).toBe(1234.56);
    expect(parseBrazilianMoney(0)).toBe(0);
    expect(parseBrazilianMoney("")).toBeNull();
    expect(parseBrazilianMoney("-1")).toBeNull();
  });

  it("interpreta datas brasileira, ISO e serial do Excel e rejeita datas impossíveis", () => {
    expect(parseCommercialDate("12/09/2026")).toBe("2026-09-12");
    expect(parseCommercialDate("2026-09-12")).toBe("2026-09-12");
    expect(parseCommercialDate(45912)).toBe("2025-09-12");
    expect(parseCommercialDate("31/02/2026")).toBeNull();
  });

  it("aceita TC inteiro e rejeita decimal ou negativo", () => {
    expect(parseTransactionCount("0")).toBe(0);
    expect(parseTransactionCount("12")).toBe(12);
    expect(parseTransactionCount("1.5")).toBe("invalid");
    expect(parseTransactionCount(-1)).toBe("invalid");
  });

  it("rejeita unidade inexistente e duplicidade de unidade e data", () => {
    const preview = previewCommercialImport(
      {
        fileName: "dados.csv",
        headers,
        mapping,
        rows: [
          ["NÃO EXISTE", "12/09/2026", "10", "1"],
          ["UND-01", "12/09/2026", "10", "1"],
          ["UND-01", "12/09/2026", "11", "2"],
        ],
      },
      stores,
    );
    expect(preview.validRows).toHaveLength(0);
    expect(preview.invalidRows[0]?.errors[0]?.code).toBe("STORE_NOT_FOUND");
    expect(
      preview.invalidRows
        .slice(1)
        .every((row) =>
          row.errors.some((error) => error.code === "DUPLICATE_STORE_DATE"),
        ),
    ).toBe(true);
  });

  it("faz parsing de CSV separado por ponto e vírgula e aspas", () => {
    expect(parseCsv('Unidade;Receita\n"UND-01";"1.234,56"')).toEqual([
      ["Unidade", "Receita"],
      ["UND-01", "1.234,56"],
    ]);
  });

  it("faz parsing de uma planilha XLSX", async () => {
    const file = await writeXlsxFile(
      [
        ["Unidade", "Data", "Receita"],
        ["UND-01", new Date(Date.UTC(2026, 8, 12)), 1234.56],
      ],
      { dateFormat: "dd/mm/yyyy" },
    ).toBuffer();
    const sheets = await readXlsxFile(file);
    expect(sheets[0]?.data[0]).toEqual(["Unidade", "Data", "Receita"]);
    expect(sheets[0]?.data[1]?.[0]).toBe("UND-01");
    expect(sheets[0]?.data[1]?.[2]).toBe(1234.56);
  });
});
