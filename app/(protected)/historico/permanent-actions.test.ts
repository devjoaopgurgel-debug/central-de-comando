import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  permanentlyDeleteRecords: vi.fn(),
  purgeChangeHistory: vi.fn(),
  revalidatePath: vi.fn(),
  verifyCurrentUserPassword: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/reauthenticate", () => ({ verifyCurrentUserPassword: mocks.verifyCurrentUserPassword }));
vi.mock("@/services/history/permanent-deletion.service", () => ({
  permanentlyDeleteDocument: vi.fn(),
  permanentlyDeleteRecords: mocks.permanentlyDeleteRecords,
  purgeChangeHistory: mocks.purgeChangeHistory,
}));

import { permanentlyDeleteRecordsAction } from "@/app/(protected)/historico/actions";

describe("ações protegidas de exclusão permanente", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { email: "rubens@nexo.test", id: "current-user" } }, error: null }) } });
  });
  it("só chama a operação privilegiada depois de reautenticar o mesmo usuário", async () => {
    mocks.verifyCurrentUserPassword.mockResolvedValue(true);
    mocks.permanentlyDeleteRecords.mockResolvedValue({ deletedCount: 1, success: true });
    await expect(permanentlyDeleteRecordsAction([{ entity_id: "item", entity_type: "action_plan" }], "senha")).resolves.toMatchObject({ success: true });
    expect(mocks.verifyCurrentUserPassword).toHaveBeenCalledWith({ email: "rubens@nexo.test", expectedUserId: "current-user", password: "senha" });
    expect(mocks.permanentlyDeleteRecords).toHaveBeenCalledWith({ actorUserId: "current-user", items: [{ entity_id: "item", entity_type: "action_plan" }] });
  });
  it("não chama a RPC quando a senha está incorreta", async () => {
    mocks.verifyCurrentUserPassword.mockResolvedValue(false);
    await expect(permanentlyDeleteRecordsAction([{ entity_id: "item", entity_type: "action_plan" }], "errada")).resolves.toEqual({ message: "Senha incorreta. Nenhum item foi excluído.", success: false });
    expect(mocks.permanentlyDeleteRecords).not.toHaveBeenCalled();
  });
  it("não chama a RPC sem sessão válida", async () => {
    mocks.createClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }) } });
    await expect(permanentlyDeleteRecordsAction([{ entity_id: "item", entity_type: "action_plan" }], "senha")).resolves.toMatchObject({ success: false });
    expect(mocks.permanentlyDeleteRecords).not.toHaveBeenCalled();
  });
  it("encerra com mensagem amigável quando o backend lança uma exceção", async () => {
    mocks.verifyCurrentUserPassword.mockResolvedValue(true);
    mocks.permanentlyDeleteRecords.mockRejectedValue(new Error("detalhe interno sensível"));

    await expect(permanentlyDeleteRecordsAction([{ entity_id: "item", entity_type: "action_plan" }], "senha")).resolves.toEqual({
      message: "Não foi possível concluir a exclusão permanente. Tente novamente.",
      success: false,
    });
  });
});
