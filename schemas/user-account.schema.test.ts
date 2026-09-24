import { describe, expect, it } from "vitest";
import { emailChangeSchema, inviteUserSchema, passwordChangeSchema, passwordConfirmationSchema, passwordRecoverySchema } from "@/schemas/user-account.schema";

describe("validações de conta", () => {
  it("exige nova senha com pelo menos doze caracteres", () => {
    expect(passwordConfirmationSchema.safeParse({ password: "curta", passwordConfirmation: "curta" }).success).toBe(false);
    expect(passwordConfirmationSchema.safeParse({ password: "senha-longa-12", passwordConfirmation: "senha-longa-12" }).success).toBe(true);
  });
  it("não aceita confirmação diferente", () => {
    expect(passwordConfirmationSchema.safeParse({ password: "senha-longa-12", passwordConfirmation: "outra-senha-12" }).success).toBe(false);
  });
  it("requer senha atual somente na alteração autenticada", () => {
    expect(passwordChangeSchema.safeParse({ currentPassword: "", password: "senha-longa-12", passwordConfirmation: "senha-longa-12" }).success).toBe(false);
  });
  it("valida e-mail em recuperação e convite", () => {
    expect(passwordRecoverySchema.safeParse({ email: "invalido" }).success).toBe(false);
    expect(inviteUserSchema.safeParse({ email: "pessoa@nexo.test", displayName: "Pessoa" }).success).toBe(true);
  });
  it("exige um e-mail válido para alterar o próprio acesso", () => {
    expect(emailChangeSchema.safeParse({ email: "invalido" }).success).toBe(false);
    expect(emailChangeSchema.safeParse({ email: "novo@nexo.test" }).success).toBe(true);
  });
});
