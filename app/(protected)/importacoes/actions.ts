"use server";

import {
  confirmDataImport,
  previewDataImport,
} from "@/services/commercial/data-imports.service";

export async function previewCommercialImportAction(input: unknown) {
  return previewDataImport(input);
}

export async function confirmCommercialImportAction(input: unknown) {
  return confirmDataImport(input);
}
