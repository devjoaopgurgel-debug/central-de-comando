import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const source = readFileSync(
  fileURLToPath(new URL("./general-registries.service.ts", import.meta.url)),
  "utf8",
);
const unitActionsSource = readFileSync(
  fileURLToPath(
    new URL("../../app/(protected)/unidades/actions.ts", import.meta.url),
  ),
  "utf8",
);

type ServiceModule = typeof import("./general-registries.service");
let withCurrentStoreClassification: ServiceModule["withCurrentStoreClassification"];

beforeAll(async () => {
  ({ withCurrentStoreClassification } = await import(
    "./general-registries.service"
  ));
});

describe("opções de classificação da unidade", () => {
  const active = {
    created_at: "2026-09-25T12:00:00Z",
    deleted_at: null,
    id: "10000000-0000-4000-8000-000000000001",
    is_active: true,
    name: "Rua",
    updated_at: "2026-09-25T12:00:00Z",
  };

  it("consulta para novos cadastros somente opções ativas e não excluídas", () => {
    expect(source).toContain('.is("deleted_at", null)');
    expect(source).toContain('query = query.eq("is_active", true)');
    expect(unitActionsSource).toContain('isActiveStoreClassification("unit"');
    expect(unitActionsSource).toContain('isActiveStoreClassification("property"');
  });

  it("mantém no formulário de edição o valor histórico inativo ou excluído", () => {
    expect(withCurrentStoreClassification([active], "Rua")).toEqual([active]);
    const records = withCurrentStoreClassification([active], "Quiosque antigo");
    expect(records[0]).toMatchObject({
      id: "current:Quiosque antigo",
      is_active: false,
      name: "Quiosque antigo",
    });
    expect(records[1]).toEqual(active);
  });
});
