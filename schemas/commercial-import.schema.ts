import { z } from "zod";

import { IMPORT_FIELDS } from "@/modules/commercial/domain/commercial-import";

const importCellSchema = z.union([
  z.boolean(),
  z.number().finite(),
  z.string(),
  z.null(),
]);

const mappingShape = Object.fromEntries(
  IMPORT_FIELDS.map((field) => [field, z.number().int().min(0).nullable()]),
) as unknown as Record<
  (typeof IMPORT_FIELDS)[number],
  z.ZodType<number | null>
>;

export const commercialImportDraftSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  headers: z.array(z.string().trim().max(255)).min(1).max(100),
  mapping: z.object(mappingShape),
  rows: z.array(z.array(importCellSchema).max(100)).max(10_000),
});
