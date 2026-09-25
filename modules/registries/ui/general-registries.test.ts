import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const registriesSource = readFileSync(
  fileURLToPath(new URL("./general-registries.tsx", import.meta.url)),
  "utf8",
);
const deleteDialogSource = readFileSync(
  fileURLToPath(new URL("../../history/ui/record-delete-dialog.tsx", import.meta.url)),
  "utf8",
);

describe("Cadastros Gerais: exclusão reversível", () => {
  it("mapeia cada cadastro para a entidade correta do Histórico", () => {
    for (const mapping of [
      'action: "action_category"',
      'checklist: "checklist_category"',
      'document: "document_category"',
      'maintenance: "maintenance_type"',
      'property: "store_property_type"',
      'responsible: "responsible"',
      'supplier: "supplier_category"',
      'unit: "store_unit_type"',
      'visit: "visit_type"',
    ]) {
      expect(registriesSource).toContain(mapping);
    }
  });

  it("mantém ativação separada e usa o diálogo de soft delete", () => {
    expect(registriesSource).toContain("setCategoryStatus.bind");
    expect(registriesSource).toContain("setResponsibleStatus.bind");
    expect(registriesSource).toContain("<RecordDeleteDialog");
    expect(registriesSource).toContain("HISTORY_ENTITY_BY_TAB[tab]");
    expect(registriesSource).toContain("HISTORY_ENTITY_BY_TAB.responsible");
    expect(registriesSource).toContain('{ id: "unit", label: "Tipos de Unidade" }');
    expect(registriesSource).toContain('{ id: "property", label: "Tipos de Propriedade" }');
  });

  it("atualiza a própria tela após excluir um cadastro", () => {
    expect(deleteDialogSource).toContain("router.replace(state.destination)");
    expect(deleteDialogSource).toContain("router.refresh()");
    expect(deleteDialogSource).toContain("restaurá-lo em Histórico");
  });
});
