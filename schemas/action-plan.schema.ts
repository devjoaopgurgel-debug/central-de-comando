import { z } from "zod";
import {
  ACTION_PRIORITIES,
  ACTION_STATUSES,
  TASK_STATUSES,
} from "@/modules/actions/domain/action-plan";

const required = (message: string) => z.string().trim().min(1, message);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.");
const optionalText = z.preprocess(
  (value) => (typeof value === "string" && !value.trim() ? null : value),
  z.string().trim().nullable().optional(),
);

export const actionPlanSchema = z.object({
  action_description: required("Informe o que será feito."),
  category: optionalText,
  cost: z.preprocess(
    (value) => (typeof value === "string" && !value.trim() ? null : value),
    z.coerce.number().min(0, "O custo não pode ser negativo.").nullable(),
  ),
  due_date: date,
  priority: z.enum(ACTION_PRIORITIES),
  problem: required("Informe o problema."),
  responsible_name: required("Informe o responsável."),
  status: z.enum(ACTION_STATUSES),
  store_id: z.string().uuid("Selecione uma unidade válida."),
  title: required("Informe o título da ação."),
});
export const actionTaskSchema = z.object({
  action_plan_id: z.string().uuid(),
  description: optionalText,
  due_date: z.preprocess(
    (value) => (value === "" ? null : value),
    date.nullable(),
  ),
  responsible_name: optionalText,
  status: z.enum(TASK_STATUSES),
  title: required("Informe o título da tarefa."),
});
export type ActionPlanInput = z.infer<typeof actionPlanSchema>;
export type ActionTaskInput = z.infer<typeof actionTaskSchema>;
