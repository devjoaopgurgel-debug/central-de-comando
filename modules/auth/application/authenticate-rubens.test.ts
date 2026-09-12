import { describe, expect, it, vi } from "vitest";

import { authenticateRubens } from "@/modules/auth/application/authenticate-rubens";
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

describe("authenticateRubens", () => {
  it("autentica o usuário correto sem expor o e-mail interno", async () => {
    const gateway = createGateway();

    await expect(
      authenticateRubens({
        email: "internal@example.test",
        gateway,
        password: "valid-test-password",
        username: "Rubens",
      }),
    ).resolves.toEqual({ status: "authenticated" });

    expect(gateway.signInWithPassword).toHaveBeenCalledWith({
      email: "internal@example.test",
      password: "valid-test-password",
    });
  });

  it("rejeita usuário incorreto antes de chamar o provedor", async () => {
    const gateway = createGateway();

    await expect(
      authenticateRubens({
        email: "internal@example.test",
        gateway,
        password: "any-test-password",
        username: "Outra pessoa",
      }),
    ).resolves.toEqual({ status: "invalid_credentials" });

    expect(gateway.signInWithPassword).not.toHaveBeenCalled();
  });

  it("retorna erro genérico para senha incorreta", async () => {
    await expect(
      authenticateRubens({
        email: "internal@example.test",
        gateway: createGateway(false),
        password: "wrong-test-password",
        username: "rubens",
      }),
    ).resolves.toEqual({ status: "invalid_credentials" });
  });

  it("isola indisponibilidade do serviço", async () => {
    const gateway = createGateway();
    vi.mocked(gateway.signInWithPassword).mockRejectedValueOnce(
      new Error("offline"),
    );

    await expect(
      authenticateRubens({
        email: "internal@example.test",
        gateway,
        password: "any-test-password",
        username: "Rubens",
      }),
    ).resolves.toEqual({ status: "service_error" });
  });

  it("preserva a distinção de indisponibilidade retornada pelo provedor", async () => {
    const gateway = createGateway();
    vi.mocked(gateway.signInWithPassword).mockResolvedValueOnce({
      reason: "service_error",
      success: false,
    });

    await expect(
      authenticateRubens({
        email: "internal@example.test",
        gateway,
        password: "any-test-password",
        username: "Rubens",
      }),
    ).resolves.toEqual({ status: "service_error" });
  });
});
