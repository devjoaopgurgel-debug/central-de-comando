import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const source = readFileSync(fileURLToPath(new URL("./history-list.tsx", import.meta.url)), "utf8");

describe("Histórico: documentos na seleção", () => {
  it("impede hard delete em massa quando houver documento e preserva a ação individual", () => {
    expect(source).toContain("const selectedDocumentCount = selectedItems.filter((item) => item.entity_type === \"document\").length;");
    expect(source).toContain("disabled={pending || selectedDocumentCount > 0}");
    expect(source).toContain("documentos precisam");
    expect(source).toContain("mode === \"deleted\" ? <Button onClick={onDelete}");
  });
});
