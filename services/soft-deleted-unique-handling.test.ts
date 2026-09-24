import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

import { createClient } from "@/lib/supabase/server";
import { createDocumentCategory } from "@/services/documents/documents.service";
import { createMaintenanceType } from "@/services/maintenance/maintenance.service";
import { createCategory, createResponsible } from "@/services/registries/general-registries.service";
import { createSupplierCategory } from "@/services/suppliers/suppliers.service";
import { createVisitType } from "@/services/visits/field-visits.service";

const deletedMessage = "Já existe um item excluído com este nome. Restaure-o em Histórico → Excluídos.";

function deletedRecordClient() {
  const maybeSingle = vi.fn().mockResolvedValue({ data: { id: "deleted-id" }, error: null });
  const not = vi.fn(() => ({ maybeSingle }));
  const eq = vi.fn(() => ({ not }));
  const select = vi.fn(() => ({ eq }));
  const insert = vi.fn();

  return {
    insert,
    supabase: {
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: "user-id" } }, error: null }) },
      from: vi.fn(() => ({ insert, select })),
    },
  };
}

describe("cadastros com registro excluído de mesmo nome", () => {
  beforeEach(() => vi.clearAllMocks());

  it("orienta a restauração em vez de expor erro técnico de unicidade", async () => {
    const mock = deletedRecordClient();
    vi.mocked(createClient).mockResolvedValue(mock.supabase as never);

    const creators = [
      () => createCategory("action_categories", "Operação"),
      () => createCategory("checklist_categories", "Operação"),
      () => createDocumentCategory("Contrato"),
      () => createMaintenanceType("Elétrica"),
      () => createResponsible({ name: "Ana" }),
      () => createSupplierCategory("Prestador"),
      () => createVisitType("Rotina"),
    ];

    for (const create of creators) {
      await expect(create()).resolves.toEqual({ message: deletedMessage, success: false });
    }

    expect(mock.insert).not.toHaveBeenCalled();
  });
});
