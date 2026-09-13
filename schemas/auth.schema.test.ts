import { describe, expect, it } from "vitest";

import { loginSchema } from "@/schemas/auth.schema";

describe("loginSchema", () => {
  it("aceita e-mail válido e senha preenchida", () => {
    expect(
      loginSchema.safeParse({
        email: "gestor@example.test",
        password: "valid-test-password",
      }).success,
    ).toBe(true);
  });

  it("rejeita e-mail inválido", () => {
    const result = loginSchema.safeParse({
      email: "email-invalido",
      password: "valid-test-password",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email).toContain(
        "Informe um e-mail válido.",
      );
    }
  });

  it("rejeita senha vazia", () => {
    const result = loginSchema.safeParse({
      email: "gestor@example.test",
      password: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password).toContain(
        "Informe a senha.",
      );
    }
  });
});
