import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  markPasswordInitialized: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
  RedirectType: { replace: "replace" },
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/services/auth/user-profiles.service", () => ({
  markPasswordInitialized: mocks.markPasswordInitialized,
}));

import { setupPasswordAction } from "@/app/(auth)/definir-senha/actions";

function passwordForm(
  password = "Senha-forte-123",
  passwordConfirmation = password,
) {
  const formData = new FormData();
  formData.set("password", password);
  formData.set("passwordConfirmation", passwordConfirmation);
  return formData;
}

function configureSession({
  initializedAt = null,
  signOutError = null,
  updateError = null,
  user = { id: "first-access-user" },
}: {
  initializedAt?: string | null;
  signOutError?: { message: string } | null;
  updateError?: { message: string } | null;
  user?: { id: string } | null;
} = {}) {
  const getUser = vi.fn().mockResolvedValue({
    data: { user },
    error: user ? null : { message: "session missing" },
  });
  const updateUser = vi
    .fn()
    .mockResolvedValue({ data: { user }, error: updateError });
  const signOut = vi.fn().mockResolvedValue({ error: signOutError });
  const maybeSingle = vi.fn().mockResolvedValue({
    data: user
      ? {
          password_initialized_at: initializedAt,
          role: "USER",
          user_id: user.id,
        }
      : null,
    error: null,
  });
  const eq = vi.fn().mockReturnValue({ maybeSingle });
  const select = vi.fn().mockReturnValue({ eq });
  mocks.createClient.mockResolvedValue({
    auth: { getUser, signOut, updateUser },
    from: vi.fn().mockReturnValue({ select }),
  });
  return { signOut, updateUser };
}

describe("definição da senha de primeiro acesso", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.markPasswordInitialized.mockResolvedValue(true);
    mocks.redirect.mockImplementation((destination: string) => {
      throw new Error(`NEXT_REDIRECT:${destination}`);
    });
  });

  it("não permite atualizar senha sem sessão válida", async () => {
    const { updateUser } = configureSession({ user: null });

    await expect(setupPasswordAction({}, passwordForm())).resolves.toEqual({
      message:
        "Sua sessão de primeiro acesso não é válida. Solicite um novo link ao administrador.",
    });
    expect(updateUser).not.toHaveBeenCalled();
    expect(mocks.markPasswordInitialized).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("rejeita senha curta e confirmação diferente antes de acessar o Auth", async () => {
    const { updateUser } = configureSession();

    await expect(
      setupPasswordAction({}, passwordForm("curta", "curta")),
    ).resolves.toMatchObject({
      fieldErrors: {
        password: ["A nova senha deve ter pelo menos 12 caracteres."],
      },
    });
    await expect(
      setupPasswordAction(
        {},
        passwordForm("Senha-forte-123", "Outra-senha-123"),
      ),
    ).resolves.toMatchObject({
      fieldErrors: { passwordConfirmation: ["As senhas não coincidem."] },
    });
    expect(updateUser).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("atualiza Auth e perfil, encerra a sessão e redireciona diretamente ao login", async () => {
    const { signOut, updateUser } = configureSession();

    await expect(setupPasswordAction({}, passwordForm())).rejects.toThrow(
      "NEXT_REDIRECT:/login?reason=first-access-complete",
    );

    expect(updateUser).toHaveBeenCalledWith({ password: "Senha-forte-123" });
    expect(mocks.markPasswordInitialized).toHaveBeenCalledWith(
      "first-access-user",
    );
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mocks.redirect).toHaveBeenCalledTimes(1);
    expect(mocks.redirect).toHaveBeenCalledWith(
      "/login?reason=first-access-complete",
      "replace",
    );
  });

  it("não aceita novamente um primeiro acesso já concluído", async () => {
    const { signOut, updateUser } = configureSession({
      initializedAt: "2026-09-25T10:00:00Z",
    });

    await expect(setupPasswordAction({}, passwordForm())).rejects.toThrow(
      "NEXT_REDIRECT:/definir-senha?reason=completed",
    );
    expect(updateUser).not.toHaveBeenCalled();
    expect(mocks.markPasswordInitialized).not.toHaveBeenCalled();
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("permanece no formulário se o Auth não salvar a senha", async () => {
    const { signOut } = configureSession({
      updateError: { message: "update failed" },
    });

    await expect(setupPasswordAction({}, passwordForm())).resolves.toEqual({
      message:
        "Não foi possível definir sua senha. Peça um novo link ao administrador.",
    });
    expect(mocks.markPasswordInitialized).not.toHaveBeenCalled();
    expect(signOut).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("não gera falso sucesso se o perfil não for atualizado", async () => {
    const { signOut } = configureSession();
    mocks.markPasswordInitialized.mockResolvedValue(false);

    await expect(setupPasswordAction({}, passwordForm())).resolves.toEqual({
      message:
        "A senha foi atualizada, mas não foi possível concluir o primeiro acesso. Entre em contato com o administrador.",
    });
    expect(signOut).not.toHaveBeenCalled();
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("trata falha ao encerrar a sessão sem reexibir link inválido", async () => {
    configureSession({ signOutError: { message: "sign out failed" } });

    await expect(setupPasswordAction({}, passwordForm())).rejects.toThrow(
      "NEXT_REDIRECT:/definir-senha?reason=finalization",
    );
    expect(mocks.redirect).toHaveBeenCalledWith(
      "/definir-senha?reason=finalization",
      "replace",
    );
    expect(mocks.redirect).not.toHaveBeenCalledWith(
      "/login?reason=first-access-complete",
      "replace",
    );
  });
});
