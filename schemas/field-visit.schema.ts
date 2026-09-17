import { z } from "zod";

import { VISIT_STATUSES } from "@/modules/visits/domain/field-visit";

const required = (message: string) => z.string().trim().min(1, message);
const optionalText = z.preprocess(
  (value) => (typeof value === "string" && !value.trim() ? null : value),
  z.string().trim().nullable().optional(),
);

export const fieldVisitSchema = z
  .object({
    notes: optionalText,
    objective: required("Informe o objetivo da visita."),
    responsible_name: required("Informe o responsável."),
    scheduled_end_at: optionalText,
    scheduled_start_at: z.string().datetime({ offset: true, message: "Informe uma data e hora válidas." }),
    status: z.enum(VISIT_STATUSES),
    store_id: z.string().uuid("Selecione uma unidade válida."),
    visit_type_id: z.string().uuid("Selecione um tipo de visita válido."),
  })
  .superRefine((value, ctx) => {
    if (value.scheduled_end_at && new Date(value.scheduled_end_at) <= new Date(value.scheduled_start_at)) {
      ctx.addIssue({ code: "custom", message: "O horário final deve ser posterior ao horário inicial.", path: ["scheduled_end_at"] });
    }
  });

export const visitNotesSchema = z.object({
  findings: optionalText,
  next_steps: optionalText,
  notes: optionalText,
});

export type FieldVisitInput = z.infer<typeof fieldVisitSchema>;
export type VisitNotesInput = z.infer<typeof visitNotesSchema>;
