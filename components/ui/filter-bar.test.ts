import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const component = readFileSync(
  fileURLToPath(new URL("./filter-bar.tsx", import.meta.url)),
  "utf8",
);

describe("FilterBar", () => {
  it("alterna a abertura dos filtros com semântica acessível", () => {
    expect(component).toContain('const [open, setOpen] = useState(true);');
    expect(component).toContain('aria-controls="filter-panel-content"');
    expect(component).toContain("aria-expanded={open}");
    expect(component).toContain("setOpen((current) => !current)");
  });

  it("anima a abertura e o fechamento sem manter as ações ocupando espaço", () => {
    expect(component).toContain("transition-[grid-template-rows,margin]");
    expect(component).toContain("duration-200");
    expect(component).toContain("grid-rows-[0fr]");
    expect(component).toContain(
      "transition-[grid-template-rows,margin,opacity]",
    );
  });
});
