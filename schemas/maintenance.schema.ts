import { z } from "zod";
import { MAINTENANCE_PRIORITIES } from "@/modules/maintenance/domain/maintenance";
const required = (message: string) => z.string().trim().min(1, message);
const nullable = z.preprocess(
  (value) => (typeof value === "string" && !value.trim() ? null : value),
  z.string().trim().nullable().optional(),
);
const cost = z.preprocess(
  (value) => (typeof value === "string" && !value.trim() ? null : value),
  z.coerce.number().min(0, "O custo não pode ser negativo.").nullable(),
);
export const maintenanceSchema = z.object({
  store_id: z.string().uuid("Selecione uma unidade válida."),
  maintenance_type_id: z
    .string()
    .uuid("Selecione um tipo de manutenção válido."),
  title: required("Informe o título."),
  description: required("Descreva a ocorrência."),
  priority: z.enum(MAINTENANCE_PRIORITIES),
  responsible_name: nullable,
  supplier_id: nullable,
  supplier_name: nullable,
  due_date: z.preprocess(
    (value) => (value === "" ? null : value),
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
      .nullable(),
  ),
  estimated_cost: cost,
});
export const maintenanceResolutionSchema = z.object({
  resolution: required("Informe a resolução antes de concluir."),
  final_cost: cost,
});
export type MaintenanceInput = z.infer<typeof maintenanceSchema>;
