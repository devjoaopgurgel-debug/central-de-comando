import { z } from "zod";
import { isBrazilianState } from "@/lib/brazilian-states";
const optional = z.preprocess(
  (v) => (typeof v === "string" && !v.trim() ? null : v),
  z.string().trim().nullable().optional(),
);
export function normalizeCnpj(value: string) {
  return value.replace(/\D/g, "");
}
export function validCnpj(value: string) {
  const cnpj = normalizeCnpj(value);
  if (!/^\d{14}$/.test(cnpj) || /^([0-9])\1+$/.test(cnpj)) return false;
  const digit = (base: string, weights: number[]) => {
    const sum = base
      .split("")
      .reduce((total, char, i) => total + Number(char) * weights[i]!, 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  return (
    digit(cnpj.slice(0, 12), [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) ===
      Number(cnpj[12]) &&
    digit(cnpj.slice(0, 13), [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) ===
      Number(cnpj[13])
  );
}
export const supplierSchema = z
  .object({
    name: z.string().trim().min(1, "Informe o nome do fornecedor."),
    supplier_category_id: optional,
    legal_name: optional,
    cnpj: optional,
    contact_name: optional,
    phone: optional,
    whatsapp: optional,
    email: z.preprocess(
      (v) => (typeof v === "string" && !v.trim() ? null : v),
      z.string().email("Informe um e-mail válido.").nullable().optional(),
    ),
    state: optional,
    city: optional,
    address: optional,
    notes: optional,
  })
  .superRefine((value, ctx) => {
    if (value.cnpj && !validCnpj(value.cnpj))
      ctx.addIssue({
        code: "custom",
        message: "Informe um CNPJ válido.",
        path: ["cnpj"],
      });
    if (value.state && !isBrazilianState(value.state))
      ctx.addIssue({
        code: "custom",
        message: "Selecione uma UF válida.",
        path: ["state"],
      });
    if (value.city && !value.state)
      ctx.addIssue({
        code: "custom",
        message: "Informe a UF da cidade.",
        path: ["state"],
      });
  });
export type SupplierInput = z.infer<typeof supplierSchema>;
