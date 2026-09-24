export const COMMERCIAL_IMPORT_TEMPLATE_FILE_NAME =
  "modelo-importacao-comercial.xlsx";

export const COMMERCIAL_IMPORT_TEMPLATE_HEADERS = [
  "Unidade",
  "Data",
  "Venda",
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
  ["Campo", "Como preencher"],
  ["Unidade", "Identifica a loja/unidade da rede."],
  ["Data", "Data à qual os dados se referem."],
  ["Venda", "Valor total vendido pela unidade naquela data."],
  ["Meta", "Objetivo de venda."],
  ["LY", "Venda do mesmo período do ano anterior."],
  ["Ticket Médio (TM)", "Valor médio gasto por cliente."],
  ["TC", "Quantidade de clientes atendidos."],
  ["Venda de Produtos", "Valor vendido especificamente em produtos, quando informado."],
  ["Obrigatórios", "Unidade, Data e Venda são obrigatórios. Os demais campos são opcionais."],
  ["Relação útil", "TM ≈ Venda ÷ TC. Essa explicação não altera os dados preenchidos."],
  ["Exemplo", "UND-01 · 18/09/2026 · Venda R$ 15.000 · Meta R$ 20.000 · LY R$ 16.000 · TM R$ 1.000 · TC 15 clientes · Venda de Produtos R$ 3.500"],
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
      sheet: "Dados",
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
