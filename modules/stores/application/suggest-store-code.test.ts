import { describe, expect, it } from "vitest";

import { suggestStoreCode } from "@/modules/stores/application/suggest-store-code";

describe("suggestStoreCode", () => {
  it("sugere o primeiro código disponível", () => {
    expect(suggestStoreCode(["UND-01", "UND-03"])).toBe("UND-02");
  });

  it("ignora códigos fora do padrão", () => {
    expect(suggestStoreCode(["LEGADO", "UND-01"])).toBe("UND-02");
  });
});
