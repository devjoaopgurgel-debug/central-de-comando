import { describe, expect, it } from "vitest";

import { cityValidationError } from "@/lib/store-location-validation";

describe("fallback de localização da unidade", () => {
  it("permite editar uma unidade existente sem alterar cidade/UF quando a fonte oficial está indisponível", () => {
    expect(cityValidationError({ kind: "unavailable" })).toBeUndefined();
  });

  it("permite o cadastro de uma nova unidade com cidade preenchida manualmente quando a fonte oficial está indisponível", () => {
    expect(cityValidationError({ kind: "unavailable" })).toBeUndefined();
  });

  it("aceita cidade pertencente à UF quando a fonte oficial responde", () => {
    expect(
      cityValidationError({ kind: "available", valid: true }),
    ).toBeUndefined();
  });

  it("rejeita cidade incompatível quando a fonte oficial responde", () => {
    expect(
      cityValidationError({ kind: "available", valid: false }),
    ).toBe("Selecione uma cidade válida para a UF informada.");
  });
});
