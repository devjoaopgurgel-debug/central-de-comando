import { z } from "zod";

const MAX_MONEY = 999_999_999_999.99;
const MAX_INTEGER = 2_147_483_647;
const moneyTextPattern = /^\d+(?:\.\d{1,2})?$/;
const integerTextPattern = /^\d+$/;

function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const [, yearValue, monthValue, dayValue] = match;
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const commercialDateSchema = z
  .string()
  .refine(isCalendarDate, "Informe uma data comercial válida.");

const moneySchema = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(moneyTextPattern, "Informe um valor com até duas casas decimais."),
  ])
  .transform(Number)
  .pipe(
    z
      .number()
      .finite("Informe um valor monetário válido.")
      .min(0, "O valor monetário não pode ser negativo.")
      .max(MAX_MONEY, "O valor monetário excede numeric(14,2).")
      .multipleOf(0.01, "Use no máximo duas casas decimais."),
  );

const nullableMoneySchema = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  moneySchema.nullable(),
);

const transactionCountSchema = z
  .union([
    z.number(),
    z
      .string()
      .trim()
      .regex(integerTextPattern, "TC deve ser um número inteiro."),
  ])
  .transform(Number)
  .pipe(
    z
      .number()
      .int("TC deve ser um número inteiro.")
      .min(0, "TC não pode ser negativo.")
      .max(MAX_INTEGER, "TC excede o limite de integer do banco."),
  );

const nullableTransactionCountSchema = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  transactionCountSchema.nullable(),
);

export const commercialMetricInputSchema = z.object({
  average_ticket: nullableMoneySchema,
  data_import_id: z.string().uuid().nullable().optional().default(null),
  metric_date: commercialDateSchema,
  product_sales: nullableMoneySchema,
  revenue: moneySchema,
  revenue_last_year: nullableMoneySchema,
  store_id: z.string().uuid(),
  target_revenue: nullableMoneySchema,
  transaction_count: nullableTransactionCountSchema,
});

export const commercialMetricKeySchema = commercialMetricInputSchema.pick({
  metric_date: true,
  store_id: true,
});

export const commercialMetricListFiltersSchema = z
  .object({
    dateFrom: commercialDateSchema.optional(),
    dateTo: commercialDateSchema.optional(),
    storeId: z.string().uuid().optional(),
  })
  .refine(
    ({ dateFrom, dateTo }) => !dateFrom || !dateTo || dateFrom <= dateTo,
    { message: "A data inicial não pode ser posterior à data final." },
  );

export const commercialMetricBatchSchema = z
  .array(commercialMetricInputSchema)
  .min(1, "Informe ao menos uma métrica comercial.")
  .superRefine((metrics, context) => {
    const keys = new Set<string>();

    metrics.forEach((metric, index) => {
      const key = `${metric.store_id}:${metric.metric_date}`;
      if (keys.has(key)) {
        context.addIssue({
          code: "custom",
          message:
            "O lote contém mais de uma linha para a mesma unidade e data.",
          path: [index, "metric_date"],
        });
      }
      keys.add(key);
    });
  });

export type CommercialMetricSchemaInput = z.input<
  typeof commercialMetricInputSchema
>;
export type CommercialMetricSchemaOutput = z.output<
  typeof commercialMetricInputSchema
>;
