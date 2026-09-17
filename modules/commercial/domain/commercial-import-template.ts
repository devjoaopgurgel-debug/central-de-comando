export const COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME =
  "modelo-importacao-comercial.xlsx";

export const COMMERCIAL_IMPORT_TEMPLATE_HEADERS = [
  "Unidade",
  "Data",
  "Receita",
  "Meta",
  "LY",
  "Ticket Médio",
  "TC",
  "Venda de Produtos",
] as const;

const headerStyle = {
  backgroundColor: "#174B3A",
  fontWeight: "bold" as const,
  textColor: "#FFFFFF",
};

const instructionRows = [
  ["Como preencher", "Orientação"],
  ["Unidade", "Informe o código cadastrado, por exemplo UND-01."],
  ["Data", "Use o formato DD/MM/AAAA."],
  ["Receita", "Campo obrigatório. Informe um valor monetário não negativo."],
  [
    "Campos opcionais",
    "Meta, LY, Ticket Médio, TC e Venda de Produtos podem ficar vazios.",
  ],
  ["Valores monetários", "Use números ou valores em reais, como 1234,56."],
  ["TC", "Informe apenas número inteiro não negativo."],
  ["Linhas", "Use uma linha para cada combinação de unidade e data."],
  ["Duplicidades", "Não repita a mesma unidade e data no mesmo arquivo."],
  ["Cabeçalhos", "Não renomeie nem altere a ordem dos cabeçalhos."],
  ["Fórmulas", "Evite fórmulas complexas; prefira valores já calculados."],
] as const;

/** The browser-only downloader writes this declaration directly to an XLSX file. */
export function buildCommercialImportTemplateSheets() {
  return [
    {
      columns: [
        { width: 18 },
        { width: 15 },
        { width: 16 },
        { width: 16 },
        { width: 16 },
        { width: 18 },
        { width: 10 },
        { width: 22 },
      ],
      data: [
        COMMERCIAL_IMPORT_TEMPLATE_HEADERS.map((value) => ({
          ...headerStyle,
          value,
        })),
      ],
      sheet: "Importação",
      showGridLines: true,
      stickyRowsCount: 1,
    },
    {
      columns: [{ width: 22 }, { width: 82 }],
      data: instructionRows.map(([topic, guidance], index) => [
        {
          ...(index === 0 ? headerStyle : { fontWeight: "bold" as const }),
          value: topic,
        },
        {
          ...(index === 0 ? headerStyle : { wrap: true }),
          value: guidance,
        },
      ]),
      sheet: "Instruções",
      showGridLines: true,
      stickyRowsCount: 1,
    },
  ];
}
