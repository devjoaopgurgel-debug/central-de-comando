import { z } from "zod";
import {
  DOCUMENT_EXTENSIONS,
  DOCUMENT_MAX_BYTES,
  DOCUMENT_MIME_TYPES,
} from "@/modules/documents/domain/document";
const text = (message: string) => z.string().trim().min(1, message);
const nullable = z.preprocess(
  (v) => (typeof v === "string" && !v.trim() ? null : v),
  z.string().trim().nullable().optional(),
);
export const documentMetadataSchema = z
  .object({
    store_id: z.string().uuid(),
    title: text("Informe o título."),
    document_category_id: nullable,
    description: nullable,
    document_date: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().nullable(),
    ),
    expires_on: z.preprocess(
      (v) => (v === "" ? null : v),
      z.string().nullable(),
    ),
    action_plan_id: nullable,
    audit_id: nullable,
    field_visit_id: nullable,
    maintenance_request_id: nullable,
  })
  .refine(
    (v) =>
      [
        v.action_plan_id,
        v.audit_id,
        v.field_visit_id,
        v.maintenance_request_id,
      ].filter(Boolean).length <= 1,
    "Escolha somente um contexto operacional.",
  );
export function validateDocumentFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (
    !extension ||
    !DOCUMENT_EXTENSIONS.includes(extension as never) ||
    !DOCUMENT_MIME_TYPES.includes(file.type as never)
  )
    return "Selecione um arquivo PDF, imagem, planilha ou documento permitido.";
  if (!file.size) return "O arquivo não pode estar vazio.";
  if (file.size > DOCUMENT_MAX_BYTES)
    return "O arquivo deve ter no máximo 20 MB.";
  return null;
}
