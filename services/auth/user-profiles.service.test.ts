import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  createSecretClient: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/secret", () => ({
  createSecretClient: mocks.createSecretClient,
}));

import {
  createManagedUser,
  getCurrentUserProfile,
  markPasswordInitialized,
  regeneratePasswordSetupLink,
  requireAdmin,
} from "@/services/auth/user-profiles.service";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function sessionWithProfile(role: "ADMIN" | "USER" | null) {
  const maybeSingle = vi.fn().mockResolvedValue({
    data: role
      ? {
          user_id: "current-user",
          display_name: "Conta",
          role,
          created_at: "2026-09-01T00:00:00Z",
        }
      : null,
  });
  mocks.createClient.mockResolvedValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "current-user", email: "current@nexo.test" } },
      }),
    },
    from: vi.fn().mockReturnValue({
      select: vi
        .fn()
        .mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle }) }),
    }),
  });
}

describe("perfis e operações administrativas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
    delete process.env.VERCEL_ENV;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
  });
  it("reconhece ADMIN e USER pelo perfil, nunca por e-mail", async () => {
    sessionWithProfile("ADMIN");
    await expect(requireAdmin()).resolves.toMatchObject({
      success: true,
      userId: "current-user",
    });
    sessionWithProfile("USER");
    await expect(requireAdmin()).resolves.toMatchObject({
      success: false,
      message: "Você não possui permissão para gerenciar usuários.",
    });
    sessionWithProfile(null);
    await expect(getCurrentUserProfile()).resolves.toBeNull();
  });
  it("só cria USER após autorização ADMIN e gera link sem enviar e-mail", async () => {
    sessionWithProfile("ADMIN");
    const insert = vi.fn().mockResolvedValue({ error: null });
    const createUser = vi
      .fn()
      .mockResolvedValue({ data: { user: { id: "new-user" } }, error: null });
    const generateLink = vi.fn().mockResolvedValue({
      data: { properties: { hashed_token: "hash-new-user" } },
      error: null,
    });
    mocks.createSecretClient.mockReturnValue({
      auth: { admin: { createUser, generateLink } },
      from: vi.fn().mockReturnValue({ insert }),
    });
    await expect(
      createManagedUser({ email: "new@nexo.test", displayName: "Novo" }),
    ).resolves.toEqual({
      setupLink:
        "http://localhost:3000/auth/confirm?token_hash=hash-new-user&type=recovery&next=%2Fdefinir-senha",
      success: true,
    });
    expect(createUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: "new@nexo.test", email_confirm: true }),
    );
    expect(generateLink).toHaveBeenCalledWith({
      email: "new@nexo.test",
      type: "recovery",
    });
    expect(insert).toHaveBeenCalledWith({
      display_name: "Novo",
      password_initialized_at: null,
      role: "USER",
      user_id: "new-user",
    });
  });
  it("gera links individuais e usa um novo token em cada geração", async () => {
    sessionWithProfile("ADMIN");
    const insert = vi.fn().mockResolvedValue({ error: null });
    const createUser = vi
      .fn()
      .mockResolvedValueOnce({ data: { user: { id: "user-a" } }, error: null })
      .mockResolvedValueOnce({ data: { user: { id: "user-b" } }, error: null });
    const generateLink = vi
      .fn()
      .mockResolvedValueOnce({
        data: { properties: { hashed_token: "hash-a" } },
        error: null,
      })
      .mockResolvedValueOnce({
        data: { properties: { hashed_token: "hash-b" } },
        error: null,
      });
    mocks.createSecretClient.mockReturnValue({
      auth: { admin: { createUser, generateLink } },
      from: vi.fn().mockReturnValue({ insert }),
    });

    const first = await createManagedUser({ email: "a@nexo.test" });
    const second = await createManagedUser({ email: "b@nexo.test" });

    expect(first).toMatchObject({ success: true });
    expect(second).toMatchObject({ success: true });
    expect(first.success && first.setupLink).not.toBe(
      second.success && second.setupLink,
    );
    expect(generateLink).toHaveBeenCalledTimes(2);
  });
  it("gera um token novo ao pedir outro link para o mesmo usuário", async () => {
    sessionWithProfile("ADMIN");
    const profileMaybeSingle = vi.fn().mockResolvedValue({
      data: {
        display_name: "Pessoa",
        password_initialized_at: null,
        role: "USER",
        user_id: "waiting-user",
      },
      error: null,
    });
    const generateLink = vi
      .fn()
      .mockResolvedValueOnce({
        data: { properties: { hashed_token: "first-hash" } },
        error: null,
      })
      .mockResolvedValueOnce({
        data: { properties: { hashed_token: "second-hash" } },
        error: null,
      });
    mocks.createSecretClient.mockReturnValue({
      auth: {
        admin: {
          generateLink,
          getUserById: vi.fn().mockResolvedValue({
            data: { user: { email: "waiting@nexo.test" } },
            error: null,
          }),
        },
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({ maybeSingle: profileMaybeSingle }),
        }),
      }),
    });

    const first = await regeneratePasswordSetupLink("waiting-user");
    const second = await regeneratePasswordSetupLink("waiting-user");

    expect(first).toEqual({
      setupLink:
        "http://localhost:3000/auth/confirm?token_hash=first-hash&type=recovery&next=%2Fdefinir-senha",
      success: true,
    });
    expect(second).toEqual({
      setupLink:
        "http://localhost:3000/auth/confirm?token_hash=second-hash&type=recovery&next=%2Fdefinir-senha",
      success: true,
    });
  });
  it("gera URL de produção sem fallback para localhost", async () => {
    process.env.VERCEL_ENV = "production";
    process.env.NEXT_PUBLIC_APP_URL = "https://nexorubens.vercel.app";
    sessionWithProfile("ADMIN");
    const insert = vi.fn().mockResolvedValue({ error: null });
    const createUser = vi
      .fn()
      .mockResolvedValue({ data: { user: { id: "prod-user" } }, error: null });
    const generateLink = vi.fn().mockResolvedValue({
      data: { properties: { hashed_token: "prod-hash" } },
      error: null,
    });
    mocks.createSecretClient.mockReturnValue({
      auth: { admin: { createUser, generateLink } },
      from: vi.fn().mockReturnValue({ insert }),
    });

    const result = await createManagedUser({ email: "prod@nexo.test" });

    expect(result).toEqual({
      setupLink:
        "https://nexorubens.vercel.app/auth/confirm?token_hash=prod-hash&type=recovery&next=%2Fdefinir-senha",
      success: true,
    });
    expect(result.success && result.setupLink).not.toContain("localhost");
  });
  it("mantém os guardrails de regeneração e exclusão no servidor", () => {
    const source = readFileSync(
      resolve(process.cwd(), "services/auth/user-profiles.service.ts"),
      "utf8",
    );
    expect(source).toContain("!profile.password_initialized_at");
    expect(source).toContain("authorization.userId === userId");
    expect(source).toContain('profile.role !== "USER"');
    expect(source).toContain("deleteUser(userId)");
    expect(source).toContain("markPasswordInitialized");
    expect(source).toContain(
      "password_initialized_at: new Date().toISOString()",
    );
    expect(source).toContain("properties?.hashed_token");
    expect(source).not.toContain("properties?.action_link");
  });
  it("confirma a inicialização somente quando o perfil foi realmente atualizado", async () => {
    const maybeSingle = vi
      .fn()
      .mockResolvedValueOnce({
        data: { user_id: "waiting-user" },
        error: null,
      })
      .mockResolvedValueOnce({ data: null, error: null });
    const select = vi.fn().mockReturnValue({ maybeSingle });
    const is = vi.fn().mockReturnValue({ select });
    const eq = vi.fn().mockReturnValue({ is });
    const update = vi.fn().mockReturnValue({ eq });
    mocks.createSecretClient.mockReturnValue({
      from: vi.fn().mockReturnValue({ update }),
    });

    await expect(markPasswordInitialized("waiting-user")).resolves.toBe(true);
    await expect(markPasswordInitialized("waiting-user")).resolves.toBe(false);
    expect(update).toHaveBeenCalledWith({
      password_initialized_at: expect.any(String),
    });
  });
});
