import { describe, expect, it, vi } from "vitest";

import {
  createStoreRecord,
  deleteStoreRecord,
  updateStoreRecord,
} from "@/modules/stores/application/manage-stores";
import type { StoreCommandGateway } from "@/modules/stores/domain/store-command";
import type { Store, StoreWritableFields } from "@/modules/stores/domain/store";

const storeValues: StoreWritableFields = {
  address: "Rua de Teste, 100",
  city: "Cidade de Teste",
  code: "UND-41",
  employees_count: 12,
  is_active: true,
  manager_name: "Pessoa Gestora",
  name: "Unidade de Teste",
  opening_date: "2026-04-10",
  ownership_type: "OWNED",
  state: "CE",
  status: "ACTIVE",
  unit_type: "STREET",
};

const storedStore: Store = {
  ...storeValues,
  created_at: "2026-09-12T12:00:00Z",
  deleted_at: null,
  id: "40000000-0000-4000-8000-000000000041",
  logo_path: null,
  updated_at: "2026-09-12T12:00:00Z",
};

function createGateway(
  overrides: Partial<StoreCommandGateway> = {},
): StoreCommandGateway {
  return {
    create: vi.fn().mockResolvedValue({ success: true, value: storedStore }),
    delete: vi.fn().mockResolvedValue({ success: true, value: undefined }),
    findById: vi.fn().mockResolvedValue({ store: storedStore, success: true }),
    hasAuthenticatedUser: vi.fn().mockResolvedValue(true),
    update: vi.fn().mockResolvedValue({ success: true, value: storedStore }),
    ...overrides,
  };
}

describe("comandos do cadastro de unidades", () => {
  it("cria uma unidade em sessão autenticada", async () => {
    const gateway = createGateway();

    await expect(createStoreRecord(gateway, storeValues)).resolves.toEqual({
      success: true,
      value: storedStore,
    });
    expect(gateway.create).toHaveBeenCalledWith(storeValues);
  });

  it("traduz código duplicado para um erro esperado", async () => {
    const gateway = createGateway({
      create: vi
        .fn()
        .mockResolvedValue({ reason: "duplicate", success: false }),
    });

    await expect(createStoreRecord(gateway, storeValues)).resolves.toEqual({
      reason: "duplicate",
      success: false,
    });
  });

  it("edita uma unidade existente sem alterar seu identificador", async () => {
    const gateway = createGateway();
    const changedValues = { ...storeValues, name: "Nome Atualizado" };

    await updateStoreRecord(gateway, storedStore.id, changedValues);

    expect(gateway.update).toHaveBeenCalledWith(storedStore.id, changedValues);
  });

  it("não tenta editar uma unidade inexistente", async () => {
    const gateway = createGateway({
      findById: vi.fn().mockResolvedValue({ store: null, success: true }),
    });

    await expect(
      updateStoreRecord(gateway, storedStore.id, storeValues),
    ).resolves.toEqual({ reason: "not_found", success: false });
    expect(gateway.update).not.toHaveBeenCalled();
  });

  it("exclui permanentemente uma unidade existente", async () => {
    const gateway = createGateway();

    await expect(deleteStoreRecord(gateway, storedStore.id)).resolves.toEqual({
      success: true,
      value: undefined,
    });
    expect(gateway.delete).toHaveBeenCalledWith(storedStore.id);
  });

  it("traduz a proteção de histórico do banco para uma orientação amigável", async () => {
    const gateway = createGateway({
      delete: vi
        .fn()
        .mockResolvedValue({ reason: "referenced", success: false }),
    });

    await expect(deleteStoreRecord(gateway, storedStore.id)).resolves.toEqual({
      message:
        "Esta unidade possui histórico vinculado e não pode ser excluída. Inative o cadastro para preservá-lo.",
      reason: "blocked",
      success: false,
    });
  });

  it("não consulta nem altera dados sem sessão válida", async () => {
    const gateway = createGateway({
      hasAuthenticatedUser: vi.fn().mockResolvedValue(false),
    });

    await expect(createStoreRecord(gateway, storeValues)).resolves.toEqual({
      reason: "unauthenticated",
      success: false,
    });
    expect(gateway.create).not.toHaveBeenCalled();
  });

  it("distingue falha de conexão durante a validação de sessão", async () => {
    const gateway = createGateway({
      hasAuthenticatedUser: vi.fn().mockRejectedValue(new Error("offline")),
    });

    await expect(createStoreRecord(gateway, storeValues)).resolves.toEqual({
      reason: "service_error",
      success: false,
    });
    expect(gateway.create).not.toHaveBeenCalled();
  });
});
