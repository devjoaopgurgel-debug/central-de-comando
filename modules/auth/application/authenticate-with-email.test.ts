import { describe, expect, it, vi } from "vitest";

import { authenticateWithEmail } from "@/modules/auth/application/authenticate-with-email";
import type { AuthGateway } from "@/modules/auth/domain/auth";

function createGateway(success = true): AuthGateway {
  return {
    signInWithPassword: vi
      .fn()
      .mockResolvedValue(
        success
          ? { success: true }
          : { reason: "invalid_credentials", success: false },
      ),
    signOut: vi.fn().mockResolvedValue(undefined),
  };
}

describe("authenticateWithEmail", () => {
  it("envia e-mail e senha diretamente ao provedor", async () => {
    const gateway = createGateway();

    await expect(
      authenticateWithEmail({
        email: "gestor@example.test",
        gateway,
        password: "valid-test-password",
      }),
    ).resolves.toEqual({ status: "authenticated" });

    expect(gateway.signInWithPassword).toHaveBeenCalledWith({
      email: "gestor@example.test",
      password: "valid-test-password",
    });
  });

  it("retorna credenciais inválidas sem revelar qual campo falhou", async () => {
    await expect(
      authenticateWithEmail({
        email: "gestor@example.test",
        gateway: createGateway(false),
        password: "wrong-test-password",
      }),
    ).resolves.toEqual({ status: "invalid_credentials" });
  });

  it("isola indisponibilidade lançada pelo serviço", async () => {
    const gateway = createGateway();
    vi.mocked(gateway.signInWithPassword).mockRejectedValueOnce(
      new Error("offline"),
    );

    await expect(
      authenticateWithEmail({
        email: "gestor@example.test",
        gateway,
        password: "any-test-password",
      }),
    ).resolves.toEqual({ status: "service_error" });
  });

  it("preserva a indisponibilidade informada pelo provedor", async () => {
    const gateway = createGateway();
    vi.mocked(gateway.signInWithPassword).mockResolvedValueOnce({
      reason: "service_error",
      success: false,
    });

    await expect(
      authenticateWithEmail({
        email: "gestor@example.test",
        gateway,
        password: "any-test-password",
      }),
    ).resolves.toEqual({ status: "service_error" });
  });
});
