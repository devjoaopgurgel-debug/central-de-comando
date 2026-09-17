import { describe, expect, it } from "vitest";

import {
  BRAZILIAN_STATES,
  isBrazilianState,
  normalizeLocationName,
} from "@/lib/brazilian-states";

describe("localidades brasileiras", () => {
  it("oferece as 27 UFs brasileiras e rejeita siglas inválidas", () => {
    expect(BRAZILIAN_STATES).toHaveLength(27);
    expect(isBrazilianState("ce")).toBe(true);
    expect(isBrazilianState("DF")).toBe(true);
    expect(isBrazilianState("XX")).toBe(false);
  });

  it("normaliza o nome da cidade para a validação contra a fonte oficial", () => {
    expect(normalizeLocationName("  São   Paulo ")).toBe("SAO PAULO");
    expect(normalizeLocationName("Itaquaquecetuba")).toBe("ITAQUAQUECETUBA");
  });
});
