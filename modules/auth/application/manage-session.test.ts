import { describe, expect, it, vi } from "vitest";

import {
  decideProtectedRoute,
  endSession,
} from "@/modules/auth/application/manage-session";
import type { AuthGateway } from "@/modules/auth/domain/auth";

describe("sessão e rotas protegidas", () => {
  it("mantém acesso quando uma sessão persistida é restaurada", () => {
    expect(decideProtectedRoute(true, { status: "authenticated" })).toEqual({
      access: "allow",
    });
  });

  it("redireciona visitante sem sessão para o login", () => {
    expect(decideProtectedRoute(true, { status: "anonymous" })).toEqual({
      access: "redirect",
      destination: "/login?reason=session",
    });
  });

  it("distingue configuração ausente de sessão expirada", () => {
    expect(decideProtectedRoute(false, { status: "anonymous" })).toEqual({
      access: "redirect",
      destination: "/login?reason=configuration",
    });
  });

  it("encerra a sessão pelo gateway", async () => {
    const gateway: AuthGateway = {
      signInWithPassword: vi.fn(),
      signOut: vi.fn().mockResolvedValue(undefined),
    };

    await endSession(gateway);

    expect(gateway.signOut).toHaveBeenCalledOnce();
  });
});
