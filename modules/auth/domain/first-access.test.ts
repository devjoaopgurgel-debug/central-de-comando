import { describe, expect, it } from "vitest";

import {
  getFirstAccessFailureReason,
  getSafeFirstAccessDestination,
  parseFirstAccessFailureReason,
} from "@/modules/auth/domain/first-access";

describe("regras do primeiro acesso", () => {
  it("aceita somente o destino interno previsto", () => {
    expect(getSafeFirstAccessDestination("/definir-senha")).toBe(
      "/definir-senha",
    );
    expect(getSafeFirstAccessDestination("https://evil.test")).toBe(
      "/definir-senha",
    );
    expect(getSafeFirstAccessDestination("//evil.test")).toBe("/definir-senha");
  });

  it("classifica expiração e invalidez sem expor o erro técnico", () => {
    expect(
      getFirstAccessFailureReason({
        code: "otp_expired",
        message: "Email link is invalid or has expired",
      }),
    ).toBe("expired");
    expect(
      getFirstAccessFailureReason({
        code: "validation_failed",
        message: "Invalid token",
      }),
    ).toBe("invalid");
  });

  it("ignora motivos arbitrários vindos da URL", () => {
    expect(parseFirstAccessFailureReason("completed")).toBe("completed");
    expect(parseFirstAccessFailureReason("finalization")).toBe("finalization");
    expect(parseFirstAccessFailureReason("raw-supabase-error")).toBeNull();
  });
});
