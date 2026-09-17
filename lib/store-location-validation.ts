export type MunicipalityValidation =
  | { kind: "available"; valid: boolean }
  | { kind: "unavailable" };

export function cityValidationError(result: MunicipalityValidation) {
  if (result.kind === "unavailable" || result.valid) return undefined;
  return "Selecione uma cidade válida para a UF informada.";
}
