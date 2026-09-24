import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  authenticateWithEmail: vi.fn(),
  getSupabaseEnvironmentState: vi.fn(),
  redirect: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/config/environment", () => ({
  getSupabaseEnvironmentState: mocks.getSupabaseEnvironmentState,
}));
vi.mock("@/modules/auth/application/authenticate-with-email", () => ({
  authenticateWithEmail: mocks.authenticateWithEmail,
}));
vi.mock("@/services/auth/supabase-auth.service", () => ({
  createSupabaseAuthGateway: vi.fn(),
}));

import { loginAction } from "@/app/(auth)/login/actions";

describe("loginAction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSupabaseEnvironmentState.mockReturnValue("configured");
    mocks.authenticateWithEmail.mockResolvedValue({ status: "authenticated" });
  });

  it("leva uma autenticação bem-sucedida ao Dashboard", async () => {
    const formData = new FormData();
    formData.set("email", "rubens@rede.com");
    formData.set("password", "senha-de-teste");

    await loginAction({}, formData);

    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/");
  });
});
