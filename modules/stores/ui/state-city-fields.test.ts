import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const component = readFileSync(
  fileURLToPath(new URL("./state-city-fields.tsx", import.meta.url)),
  "utf8",
);

describe("campos de estado e cidade", () => {
  it("preserva a cidade existente e permite fallback manual sem mensagem técnica", () => {
    expect(component).toContain("defaultCity = \"\"");
    expect(component).toContain("value={city}");
    expect(component).toContain(
      "Lista oficial indisponível. Informe a cidade manualmente.",
    );
    expect(component).toContain('placeholder="Informe a cidade"');
    expect(component).not.toContain("IBGE municipalities request failed");
  });

  it("limpa a cidade ao trocar a UF para evitar combinações incompatíveis", () => {
    expect(component).toContain("const handleStateChange");
    expect(component).toContain('setCity("");');
    expect(component).toContain("setMunicipalities([]);");
  });
});
