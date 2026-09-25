import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createSecretClient: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/secret", () => ({ createSecretClient: mocks.createSecretClient }));

import { permanentlyDeleteRecords, purgeChangeHistory } from "@/services/history/permanent-deletion.service";

describe("serviço de exclusão permanente", () => {
  beforeEach(() => vi.clearAllMocks());
  it("só chama a RPC privilegiada com o lote e o ator recebidos", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 2, error: null });
    mocks.createSecretClient.mockReturnValue({ rpc });
    await expect(permanentlyDeleteRecords({ actorUserId: "user", items: [{ entity_id: "id", entity_type: "action_plan" }] })).resolves.toEqual({ deletedCount: 2, success: true });
    expect(rpc).toHaveBeenCalledWith("permanently_delete_soft_deleted_records", { p_actor_user_id: "user", p_items: [{ entity_id: "id", entity_type: "action_plan" }] });
  });
  it("não expõe detalhes técnicos quando a configuração privilegiada falha", async () => {
    mocks.createSecretClient.mockImplementation(() => { throw new Error("SUPABASE_SECRET_KEY ausente"); });
    await expect(permanentlyDeleteRecords({ actorUserId: "user", items: [] })).resolves.toEqual({
      message: "Não foi possível concluir a exclusão permanente. Verifique a configuração do servidor e tente novamente.",
      success: false,
    });
  });
  it("retorna falha amigável quando a RPC rejeita a operação", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: "erro interno" } });
    mocks.createSecretClient.mockReturnValue({ rpc });
    await expect(permanentlyDeleteRecords({ actorUserId: "user", items: [{ entity_id: "id", entity_type: "action_plan" }] })).resolves.toEqual({
      message: "Não foi possível excluir permanentemente os itens selecionados.",
      success: false,
    });
  });
  it("limpa apenas os eventos selecionados quando clearAll é falso", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: 1, error: null });
    mocks.createSecretClient.mockReturnValue({ rpc });
    await purgeChangeHistory({ actorUserId: "user", eventIds: ["event"] });
    expect(rpc).toHaveBeenCalledWith("purge_change_history_events", { p_actor_user_id: "user", p_clear_all: false, p_event_ids: ["event"] });
  });
});
