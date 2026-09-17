import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));

import { createClient } from "@/lib/supabase/server";
import {
  getStoreLogoUrl,
  removeStoreLogo,
  uploadStoreLogo,
} from "@/services/stores/store-logo.service";

const storeId = "10000000-0000-4000-8000-000000000001";
const previousPath = `${storeId}/previous.png`;

function file(): File {
  return {
    arrayBuffer: async () =>
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).buffer,
    size: 8,
    type: "image/png",
  } as File;
}

function createSupabaseMock({
  logoPath = previousPath,
  updateError = null,
}: {
  logoPath?: string | null;
  updateError?: unknown;
} = {}) {
  const maybeSingle = vi.fn().mockResolvedValue({
    data: { logo_path: logoPath },
    error: null,
  });
  const update = vi.fn(() => ({
    eq: vi.fn(() => ({
      maybeSingle: vi.fn().mockResolvedValue({
        data: updateError ? null : { id: storeId },
        error: updateError,
      }),
      select: vi.fn(() => ({
        maybeSingle: vi.fn().mockResolvedValue({
          data: updateError ? null : { id: storeId },
          error: updateError,
        }),
      })),
    })),
  }));
  const upload = vi.fn().mockResolvedValue({ error: null });
  const remove = vi.fn().mockResolvedValue({ error: null });
  const storageFrom = vi.fn(() => ({ remove, upload }));
  const supabase = {
    from: vi.fn(() => ({
      select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle })) })),
      update,
    })),
    storage: { from: storageFrom },
  };

  return { remove, supabase, update, upload };
}

describe("serviço de logo da unidade", () => {
  beforeEach(() => vi.clearAllMocks());

  it("troca o caminho no cadastro e remove o arquivo anterior", async () => {
    const mock = createSupabaseMock();
    vi.mocked(createClient).mockResolvedValue(mock.supabase as never);

    await expect(uploadStoreLogo(storeId, file())).resolves.toEqual({
      success: true,
    });
    expect(mock.upload).toHaveBeenCalledOnce();
    expect(mock.update).toHaveBeenCalledWith(
      expect.objectContaining({ logo_path: expect.stringMatching(/\.png$/) }),
    );
    expect(mock.remove).toHaveBeenCalledWith([previousPath]);
  });

  it("limpa o caminho e o objeto ao remover a imagem", async () => {
    const mock = createSupabaseMock();
    vi.mocked(createClient).mockResolvedValue(mock.supabase as never);

    await expect(removeStoreLogo(storeId)).resolves.toEqual({ success: true });
    expect(mock.update).toHaveBeenCalledWith({ logo_path: null });
    expect(mock.remove).toHaveBeenCalledWith([previousPath]);
  });

  it("não consulta Storage quando não existe caminho para assinar", async () => {
    await expect(getStoreLogoUrl(storeId, null)).resolves.toBeNull();
    expect(createClient).not.toHaveBeenCalled();
  });
});
