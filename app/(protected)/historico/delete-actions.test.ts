import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  softDeleteRecord: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/services/history/change-history.service", () => ({ softDeleteRecord: mocks.softDeleteRecord }));

import { softDeleteRecordAction } from "@/app/(protected)/historico/delete-actions";

describe("ação de exclusão reversível", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    ["action_plan", "/acoes"],
    ["audit", "/auditorias"],
    ["checklist_template", "/checklists"],
    ["field_visit", "/visitas"],
    ["maintenance_request", "/manutencoes"],
    ["document", "/documentos"],
    ["supplier", "/fornecedores"],
    ["store", "/unidades"],
  ] as const)("retorna %s para %s somente após sucesso", async (entityType, destination) => {
    mocks.softDeleteRecord.mockResolvedValue({ success: true });

    await expect(softDeleteRecordAction(entityType, "record-id", {})).resolves.toEqual({ destination });
    expect(mocks.revalidatePath).toHaveBeenCalled();
  });

  it("não retorna destino nem revalida quando a exclusão falha", async () => {
    mocks.softDeleteRecord.mockResolvedValue({ message: "Não foi possível excluir.", success: false });

    await expect(softDeleteRecordAction("action_plan", "record-id", {})).resolves.toEqual({ message: "Não foi possível excluir." });
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
