import { describe, expect, it } from "vitest";

import {
  buildStoreLogoPath,
  hasStoreLogoPath,
  isStoreLogoPathForStore,
  STORE_LOGO_MAX_BYTES,
  validateStoreLogoContent,
  validateStoreLogoFile,
} from "@/modules/stores/domain/store-logo";

describe("logo da unidade", () => {
  it.each(["image/png", "image/jpeg", "image/webp"])(
    "aceita %s até o limite de tamanho",
    (type) => {
      expect(
        validateStoreLogoFile({ size: STORE_LOGO_MAX_BYTES, type }),
      ).toEqual({
        success: true,
      });
    },
  );

  it("rejeita formato não permitido e arquivos acima de 5 MB", () => {
    expect(
      validateStoreLogoFile({ size: 100, type: "image/gif" }),
    ).toMatchObject({
      success: false,
    });
    expect(
      validateStoreLogoFile({
        size: STORE_LOGO_MAX_BYTES + 1,
        type: "image/png",
      }),
    ).toMatchObject({ success: false });
  });

  it("cria um caminho privado identificável pela unidade", () => {
    const path = buildStoreLogoPath(
      "10000000-0000-4000-8000-000000000001",
      "image/webp",
    );

    expect(path).toMatch(
      /^10000000-0000-4000-8000-000000000001\/[a-f0-9-]+\.webp$/,
    );
  });

  it("mantém caminhos de substituição distintos e preserva o fallback sem caminho", () => {
    const storeId = "10000000-0000-4000-8000-000000000001";
    const first = buildStoreLogoPath(storeId, "image/png");
    const replacement = buildStoreLogoPath(storeId, "image/png");

    expect(replacement).not.toBe(first);
    expect(hasStoreLogoPath(null)).toBe(false);
    expect(hasStoreLogoPath("")).toBe(false);
    expect(hasStoreLogoPath(first)).toBe(true);
    expect(isStoreLogoPathForStore(storeId, first)).toBe(true);
    expect(isStoreLogoPathForStore("outro-id", first)).toBe(false);
  });

  it("confere a assinatura do conteúdo, além do MIME declarado", () => {
    expect(
      validateStoreLogoContent(
        "image/png",
        new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      ),
    ).toEqual({ success: true });
    expect(
      validateStoreLogoContent("image/png", new Uint8Array([1, 2, 3, 4])),
    ).toMatchObject({ success: false });
  });
});
