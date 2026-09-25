import { z } from "zod";

import {
  STORE_STATUSES,
} from "@/modules/stores/domain/store";
import { isBrazilianState } from "@/lib/brazilian-states";

const requiredText = (message: string) => z.string().trim().min(1, message);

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

export const storeFormSchema = z.object({
  address: requiredText("Informe o endereço."),
  city: requiredText("Informe a cidade."),
  code: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .pipe(
      z
        .string()
        .regex(/^UND-\d{2}$/, "Use o formato UND-01, com dois dígitos."),
    ),
  employees_count: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? undefined : value,
    z.coerce
      .number({ error: "Informe o tamanho da equipe." })
      .int("Informe um número inteiro.")
      .min(0, "A equipe não pode ser negativa.")
      .max(32767, "Informe uma equipe de até 32.767 pessoas."),
  ),
  is_active: z.preprocess(
    (value) => value === true || value === "on",
    z.boolean(),
  ),
  manager_name: requiredText("Informe o nome do gerente."),
  name: requiredText("Informe o nome da unidade."),
  opening_date: z
    .string()
    .min(1, "Informe a data de abertura.")
    .refine(isCalendarDate, "Informe uma data válida."),
  ownership_type: requiredText("Selecione o tipo de propriedade.").max(
    100,
    "Informe um tipo de propriedade com até 100 caracteres.",
  ),
  state: z
    .string()
    .trim()
    .transform((value) => value.toUpperCase())
    .pipe(
      z
        .string()
        .refine(isBrazilianState, "Selecione uma UF brasileira válida."),
    ),
  status: z.enum(STORE_STATUSES, { error: "Selecione o status." }),
  unit_type: requiredText("Selecione o tipo de unidade.").max(
    100,
    "Informe um tipo de unidade com até 100 caracteres.",
  ),
});

export type StoreFormInput = z.infer<typeof storeFormSchema>;
