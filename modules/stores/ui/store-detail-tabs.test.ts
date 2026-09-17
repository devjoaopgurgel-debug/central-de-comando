import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const tabs = readFileSync(
  fileURLToPath(new URL("./store-detail-tabs.tsx", import.meta.url)),
  "utf8",
);
const page = readFileSync(
  fileURLToPath(
    new URL("../../../app/(protected)/unidades/[id]/page.tsx", import.meta.url),
  ),
  "utf8",
);

describe("detalhe da unidade", () => {
  it("organiza as informações nas quatro áreas previstas", () => {
    for (const label of ["Resumo", "Comercial", "Ações", "Auditorias"]) {
      expect(tabs).toContain(`label: "${label}"`);
    }
    for (const tab of ["summary", "commercial", "actions", "audits"]) {
      expect(page).toContain(`data-tab="${tab}"`);
    }
  });

  it("mantém a troca acessível e com transição discreta", () => {
    expect(tabs).toContain('role="tablist"');
    expect(tabs).toContain('role="tabpanel"');
    expect(tabs).toContain("transition-colors duration-200");
  });
});
