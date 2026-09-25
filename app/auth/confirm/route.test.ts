import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createClient: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));

import { GET } from "@/app/auth/confirm/route";

function confirmationRequest(query: string) {
  return new NextRequest(`http://localhost:3000/auth/confirm?${query}`);
}

function configureSupabase({
  initializedAt = null,
  profileError = null,
  verifyError = null,
}: {
  initializedAt?: string | null;
  profileError?: { message: string } | null;
  verifyError?: { code?: string; message: string } | null;
} = {}) {
  const verifyOtp = vi.fn().mockResolvedValue({
    data: { user: verifyError ? null : { id: "user-id" } },
    error: verifyError,
  });
  const signOut = vi.fn().mockResolvedValue({ error: null });
  const maybeSingle = vi.fn().mockResolvedValue({
    data: profileError
      ? null
      : {
          password_initialized_at: initializedAt,
          role: "USER",
          user_id: "user-id",
        },
    error: profileError,
  });
  const eq = vi.fn().mockReturnValue({ maybeSingle });
  const select = vi.fn().mockReturnValue({ eq });
  mocks.createClient.mockResolvedValue({
    auth: { signOut, verifyOtp },
    from: vi.fn().mockReturnValue({ select }),
  });
  return { signOut, verifyOtp };
}

describe("confirmação server-side do primeiro acesso", () => {
  beforeEach(() => vi.clearAllMocks());

  it("valida token_hash com verifyOtp, cria a sessão e segue para definir senha", async () => {
    const { verifyOtp } = configureSupabase();

    const response = await GET(
      confirmationRequest(
        "token_hash=fresh-hash&type=recovery&next=%2Fdefinir-senha",
      ),
    );

    expect(verifyOtp).toHaveBeenCalledWith({
      token_hash: "fresh-hash",
      type: "recovery",
    });
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha",
    );
  });

  it("não aceita redirect externo pelo parâmetro next", async () => {
    configureSupabase();

    const response = await GET(
      confirmationRequest(
        "token_hash=fresh-hash&type=recovery&next=https%3A%2F%2Fevil.test",
      ),
    );

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha",
    );
  });

  it("distingue token expirado de token inválido", async () => {
    configureSupabase({
      verifyError: { code: "otp_expired", message: "Token has expired" },
    });
    const expired = await GET(
      confirmationRequest("token_hash=old&type=recovery"),
    );
    expect(expired.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha?reason=expired",
    );

    configureSupabase({
      verifyError: { code: "validation_failed", message: "Invalid token" },
    });
    const invalid = await GET(
      confirmationRequest("token_hash=bad&type=recovery"),
    );
    expect(invalid.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha?reason=invalid",
    );
  });

  it("bloqueia primeiro acesso já concluído e encerra a sessão transitória", async () => {
    const { signOut } = configureSupabase({
      initializedAt: "2026-09-25T10:00:00Z",
    });

    const response = await GET(
      confirmationRequest("token_hash=other-valid&type=recovery"),
    );

    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha?reason=completed",
    );
  });

  it("rejeita parâmetros ausentes sem tentar validar token", async () => {
    const { verifyOtp } = configureSupabase();

    const response = await GET(confirmationRequest("next=%2Fdefinir-senha"));

    expect(verifyOtp).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/definir-senha?reason=invalid",
    );
  });
});
