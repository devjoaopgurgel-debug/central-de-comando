import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ createClient: vi.fn(), createSecretClient: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/secret", () => ({ createSecretClient: mocks.createSecretClient }));

import { createManagedUser, getCurrentUserProfile, requireAdmin } from "@/services/auth/user-profiles.service";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function sessionWithProfile(role: "ADMIN" | "USER" | null) {
  const maybeSingle = vi.fn().mockResolvedValue({ data: role ? { user_id: "current-user", display_name: "Conta", role, created_at: "2026-09-01T00:00:00Z" } : null });
  mocks.createClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: "current-user", email: "current@nexo.test" } } }) }, from: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle }) }) }) });
}

describe("perfis e operações administrativas", () => {
  beforeEach(() => { vi.clearAllMocks(); process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000"; });
  it("reconhece ADMIN e USER pelo perfil, nunca por e-mail", async () => {
    sessionWithProfile("ADMIN");
    await expect(requireAdmin()).resolves.toMatchObject({ success: true, userId: "current-user" });
    sessionWithProfile("USER");
    await expect(requireAdmin()).resolves.toMatchObject({ success: false, message: "Você não possui permissão para gerenciar usuários." });
    sessionWithProfile(null);
    await expect(getCurrentUserProfile()).resolves.toBeNull();
  });
  it("só cria USER após autorização ADMIN e gera link sem enviar e-mail", async () => {
    sessionWithProfile("ADMIN");
    const insert = vi.fn().mockResolvedValue({ error: null });
    const createUser = vi.fn().mockResolvedValue({ data: { user: { id: "new-user" } }, error: null });
    const generateLink = vi.fn().mockResolvedValue({ data: { properties: { action_link: "https://secure.test/link" } }, error: null });
    mocks.createSecretClient.mockReturnValue({ auth: { admin: { createUser, generateLink } }, from: vi.fn().mockReturnValue({ insert }) });
    await expect(createManagedUser({ email: "new@nexo.test", displayName: "Novo" })).resolves.toEqual({ setupLink: "https://secure.test/link", success: true });
    expect(createUser).toHaveBeenCalledWith(expect.objectContaining({ email: "new@nexo.test", email_confirm: true }));
    expect(generateLink).toHaveBeenCalledWith({ email: "new@nexo.test", options: { redirectTo: "http://localhost:3000/definir-senha" }, type: "recovery" });
    expect(insert).toHaveBeenCalledWith({ display_name: "Novo", password_initialized_at: null, role: "USER", user_id: "new-user" });
  });
  it("mantém os guardrails de regeneração e exclusão no servidor", () => {
    const source = readFileSync(resolve(process.cwd(), "services/auth/user-profiles.service.ts"), "utf8");
    expect(source).toContain("!profile.password_initialized_at");
    expect(source).toContain("authorization.userId === userId");
    expect(source).toContain('profile.role !== "USER"');
    expect(source).toContain("deleteUser(userId)");
    expect(source).toContain("markPasswordInitialized");
    expect(source).toContain("password_initialized_at: new Date().toISOString()");
  });
});
