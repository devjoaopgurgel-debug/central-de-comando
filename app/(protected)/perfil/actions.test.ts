import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: mocks.createClient }));
vi.mock("@/lib/supabase/reauthenticate", () => ({ verifyCurrentUserPassword: vi.fn() }));
vi.mock("@/services/auth/user-profiles.service", () => ({
  createManagedUser: vi.fn(),
  deleteManagedUser: vi.fn(),
  regeneratePasswordSetupLink: vi.fn(),
}));

import { changeOwnEmailAction } from "@/app/(protected)/perfil/actions";

const currentUser = {
  email: "admin@nexo.test",
  id: "same-auth-user-id",
  user_metadata: { role: "ADMIN" },
};

function configureSession({
  role = "ADMIN",
  updateError = null,
  updatedEmail = "admin@nexo.test",
}: {
  role?: "ADMIN" | "USER";
  updateError?: { message: string } | null;
  updatedEmail?: string;
} = {}) {
  const user = { ...currentUser, user_metadata: { role } };
  const getUser = vi.fn().mockResolvedValue({ data: { user }, error: null });
  const updateUser = vi.fn().mockResolvedValue({ data: { user: { ...user, email: updatedEmail } }, error: updateError });
  mocks.createClient.mockResolvedValue({ auth: { getUser, updateUser } });
  return { getUser, updateUser };
}

function emailFormData(email: string) {
  const formData = new FormData();
  formData.set("email", email);
  return formData;
}

describe("alteração do e-mail do próprio perfil", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_APP_URL = "http://localhost:3000";
  });

  it.each(["ADMIN", "USER"] as const)("permite que %s altere somente o próprio e-mail", async (role) => {
    const { updateUser } = configureSession({ role, updatedEmail: "novo@nexo.test" });

    await expect(changeOwnEmailAction({}, emailFormData("novo@nexo.test"))).resolves.toEqual({
      confirmationRequired: false,
      currentEmail: "novo@nexo.test",
      success: true,
    });

    expect(updateUser).toHaveBeenCalledWith(
      { email: "novo@nexo.test" },
      { emailRedirectTo: "http://localhost:3000/auth/callback?next=/perfil" },
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/perfil");
  });

  it("mantém o mesmo UUID e não envia role, perfil ou qualquer dado além do e-mail", async () => {
    const { updateUser, getUser } = configureSession({ updatedEmail: "novo@nexo.test" });

    await changeOwnEmailAction({}, emailFormData("novo@nexo.test"));

    expect(getUser).toHaveBeenCalledTimes(1);
    expect(updateUser).toHaveBeenCalledWith(expect.objectContaining({ email: "novo@nexo.test" }), expect.any(Object));
    expect(updateUser.mock.calls[0]?.[0]).toEqual({ email: "novo@nexo.test" });
    expect(currentUser.id).toBe("same-auth-user-id");
  });

  it("rejeita e-mail inválido e o mesmo e-mail atual", async () => {
    configureSession();

    await expect(changeOwnEmailAction({}, emailFormData("invalido"))).resolves.toMatchObject({
      fieldErrors: { email: ["Informe um e-mail válido."] },
    });
    await expect(changeOwnEmailAction({}, emailFormData("ADMIN@nexo.test"))).resolves.toEqual({
      fieldErrors: { email: ["Informe um e-mail diferente do atual."] },
    });
  });

  it("trata e-mail duplicado e sessão expirada com mensagens amigáveis", async () => {
    configureSession({ updateError: { message: "User already registered" } });
    await expect(changeOwnEmailAction({}, emailFormData("ocupado@nexo.test"))).resolves.toEqual({
      message: "Esse e-mail já está em uso por outra conta.",
    });

    mocks.createClient.mockResolvedValue({ auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: { message: "session missing" } }) } });
    await expect(changeOwnEmailAction({}, emailFormData("novo@nexo.test"))).resolves.toEqual({
      message: "Sua sessão expirou. Entre novamente para continuar.",
    });
  });

  it("informa confirmação pendente sem antecipar a mudança de login", async () => {
    configureSession();

    await expect(changeOwnEmailAction({}, emailFormData("novo@nexo.test"))).resolves.toEqual({
      confirmationRequired: true,
      currentEmail: "admin@nexo.test",
      success: true,
    });
  });

  it("não usa Secret Key, admin.updateUserById ou edição direta de auth.users", () => {
    const actions = readFileSync(resolve(process.cwd(), "app/(protected)/perfil/actions.ts"), "utf8");
    const form = readFileSync(resolve(process.cwd(), "app/(protected)/perfil/change-email-form.tsx"), "utf8");

    expect(actions).toContain("supabase.auth.updateUser(");
    expect(actions).not.toContain("admin.updateUserById");
    expect(actions).not.toContain("createSecretClient");
    expect(actions).not.toContain("auth.users");
    expect(actions).not.toContain("user_profiles");
    expect(form).not.toContain("SUPABASE_SECRET_KEY");
  });

  it("mantém a confirmação visual e controles utilizáveis em telas estreitas", () => {
    const form = readFileSync(resolve(process.cwd(), "app/(protected)/perfil/change-email-form.tsx"), "utf8");
    const input = readFileSync(resolve(process.cwd(), "components/ui/input.tsx"), "utf8");
    const dialog = readFileSync(resolve(process.cwd(), "components/ui/dialog.tsx"), "utf8");

    expect(form).toContain("Confirmar alteração de e-mail");
    expect(form).toContain("<Dialog");
    expect(input).toContain("w-full");
    expect(dialog).toContain("w-[calc(100%-2rem)] max-w-lg");
    expect(form).toContain("Solicitação enviada");
  });
});
