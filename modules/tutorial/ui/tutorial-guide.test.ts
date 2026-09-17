import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const tutorial = readFileSync(
  fileURLToPath(new URL("./tutorial-guide.tsx", import.meta.url)),
  "utf8",
);

describe("tutorial", () => {
  it("mantém todas as áreas operacionais documentadas", () => {
    for (const label of [
      "Começando",
      "Visão Geral",
      "Unidades",
      "Importações",
      "Indicadores",
      "Ranking",
      "Ações",
      "Checklists",
      "Auditorias",
      "Cadastros Gerais",
    ]) {
      expect(tutorial).toContain(`label: "${label}"`);
    }
  });

  it("inclui propósito, quando usar, passos e links de ação", () => {
    expect(tutorial).toContain("intro:");
    expect(tutorial).toContain("whenToUse");
    expect(tutorial).toContain("active.steps.map");
    expect(tutorial).toContain("href={active.href}");
  });
});
