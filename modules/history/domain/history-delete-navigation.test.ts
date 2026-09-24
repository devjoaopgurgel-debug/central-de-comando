import { describe, expect, it } from "vitest";

import { historyDeleteDestination } from "@/modules/history/domain/history";

describe("destinos após exclusão reversível", () => {
  it.each([
    ["action_plan", "/acoes"],
    ["audit", "/auditorias"],
    ["checklist_template", "/checklists"],
    ["field_visit", "/visitas"],
    ["maintenance_request", "/manutencoes"],
    ["document", "/documentos"],
    ["supplier", "/fornecedores"],
    ["store", "/unidades"],
    ["action_category", "/cadastros"],
  ] as const)("envia %s para %s", (entityType, destination) => {
    expect(historyDeleteDestination(entityType)).toBe(destination);
    expect(historyDeleteDestination(entityType)).not.toContain("[id]");
  });
});
