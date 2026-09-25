import "server-only";

import { getApplicationUrl } from "@/config/application-url";
import { createClient } from "@/lib/supabase/server";
import { createSecretClient } from "@/lib/supabase/secret";
import type { UserProfile, UserRole } from "@/modules/auth/domain/user-profile";

export type CurrentUserProfile = UserProfile & { email: string };

export type ManagedUser = {
  createdAt: string;
  displayName: string | null;
  email: string;
  role: UserRole | null;
  passwordInitializedAt: string | null;
  status: "Aguardando senha" | "Ativo";
  userId: string;
};

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) return null;
  return { supabase, user: data.user };
}

export async function getCurrentUserProfile(): Promise<CurrentUserProfile | null> {
  const session = await getAuthenticatedUser();
  if (!session) return null;

  const { data } = await session.supabase
    .from("user_profiles")
    .select("user_id, display_name, role, created_at")
    .eq("user_id", session.user.id)
    .maybeSingle();

  if (!data || (data.role !== "ADMIN" && data.role !== "USER")) return null;
  return {
    createdAt: data.created_at,
    displayName: data.display_name,
    email: session.user.email!,
    role: data.role,
    userId: data.user_id,
  };
}

export async function requireAdmin(): Promise<
  | { email: string; success: true; userId: string }
  | { message: string; success: false }
> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return {
      message:
        "Seu perfil não está disponível. Entre novamente para continuar.",
      success: false,
    };
  }
  if (profile.role !== "ADMIN") {
    return {
      message: "Você não possui permissão para gerenciar usuários.",
      success: false,
    };
  }
  return { email: profile.email, success: true, userId: profile.userId };
}

export async function listManagedUsers(): Promise<
  { success: true; users: ManagedUser[] } | { message: string; success: false }
> {
  const authorization = await requireAdmin();
  if (!authorization.success) return authorization;

  try {
    const secret = createSecretClient();
    const [
      { data: authData, error: authError },
      { data: profiles, error: profileError },
    ] = await Promise.all([
      secret.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      secret
        .from("user_profiles")
        .select("user_id, display_name, password_initialized_at, role"),
    ]);
    if (authError || profileError) {
      return {
        message: "Não foi possível carregar os usuários agora.",
        success: false,
      };
    }
    const profilesById = new Map(
      (profiles ?? []).map((profile) => [profile.user_id, profile]),
    );
    return {
      success: true,
      users: authData.users
        .filter((user) => Boolean(user.email))
        .map((user) => {
          const profile = profilesById.get(user.id);
          return {
            createdAt: user.created_at,
            displayName: profile?.display_name ?? null,
            email: user.email!,
            passwordInitializedAt: profile?.password_initialized_at ?? null,
            role: profile?.role ?? null,
            status: (profile?.role === "USER" &&
            !profile.password_initialized_at
              ? "Aguardando senha"
              : "Ativo") as ManagedUser["status"],
            userId: user.id,
          };
        })
        .sort((left, right) => left.email.localeCompare(right.email, "pt-BR")),
    };
  } catch {
    return {
      message: "A gestão de usuários não está configurada neste ambiente.",
      success: false,
    };
  }
}

export async function createManagedUser(input: {
  displayName?: string;
  email: string;
}) {
  const authorization = await requireAdmin();
  if (!authorization.success) return authorization;

  try {
    const secret = createSecretClient();
    const { data: created, error: createError } =
      await secret.auth.admin.createUser({
        email: input.email,
        email_confirm: true,
        user_metadata: input.displayName
          ? { name: input.displayName }
          : undefined,
      });
    if (createError || !created.user) {
      return {
        message:
          "Não foi possível adicionar o usuário. Verifique o e-mail e tente novamente.",
        success: false as const,
      };
    }
    const { error: profileError } = await secret.from("user_profiles").insert({
      display_name: input.displayName?.trim() || null,
      password_initialized_at: null,
      role: "USER",
      user_id: created.user.id,
    });
    if (profileError) {
      await secret.auth.admin.deleteUser(created.user.id);
      return {
        message:
          "Não foi possível concluir a criação do usuário. Nenhuma conta foi mantida.",
        success: false as const,
      };
    }
    const link = await generatePasswordSetupLink(secret, input.email);
    if (!link.success) {
      await secret.auth.admin.deleteUser(created.user.id);
      return link;
    }
    return { setupLink: link.setupLink, success: true as const };
  } catch {
    return {
      message: "A criação de usuários não está configurada neste ambiente.",
      success: false as const,
    };
  }
}

async function generatePasswordSetupLink(
  secret: ReturnType<typeof createSecretClient>,
  email: string,
): Promise<
  { setupLink: string; success: true } | { message: string; success: false }
> {
  const { data, error } = await secret.auth.admin.generateLink({
    email,
    type: "recovery",
  });
  const tokenHash = data?.properties?.hashed_token;
  if (error || !tokenHash) {
    return {
      message: "Não foi possível gerar o link para definir a senha.",
      success: false,
    };
  }

  const setupUrl = new URL("/auth/confirm", getApplicationUrl());
  setupUrl.searchParams.set("token_hash", tokenHash);
  setupUrl.searchParams.set("type", "recovery");
  setupUrl.searchParams.set("next", "/definir-senha");

  return { setupLink: setupUrl.toString(), success: true };
}

export async function regeneratePasswordSetupLink(userId: string) {
  const authorization = await requireAdmin();
  if (!authorization.success) return authorization;
  try {
    const secret = createSecretClient();
    const { data: profile, error: profileError } = await secret
      .from("user_profiles")
      .select("display_name, password_initialized_at, role, user_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (
      profileError ||
      !profile ||
      profile.role !== "USER" ||
      profile.password_initialized_at
    ) {
      return {
        message: "Esse usuário não está aguardando a definição de senha.",
        success: false as const,
      };
    }
    const { data: authData, error: authError } =
      await secret.auth.admin.getUserById(userId);
    if (authError || !authData.user?.email)
      return {
        message: "Não foi possível localizar o usuário.",
        success: false as const,
      };
    return generatePasswordSetupLink(secret, authData.user.email);
  } catch {
    return {
      message: "Não foi possível gerar um novo link agora.",
      success: false as const,
    };
  }
}

export async function deleteManagedUser(userId: string) {
  const authorization = await requireAdmin();
  if (!authorization.success) return authorization;
  if (authorization.userId === userId)
    return {
      message: "Você não pode excluir sua própria conta.",
      success: false as const,
    };
  try {
    const secret = createSecretClient();
    const { data: profile, error: profileError } = await secret
      .from("user_profiles")
      .select("role, user_id")
      .eq("user_id", userId)
      .maybeSingle();
    if (profileError || !profile)
      return { message: "Usuário não encontrado.", success: false as const };
    if (profile.role !== "USER")
      return {
        message:
          "Contas de administrador não podem ser excluídas por esta tela.",
        success: false as const,
      };
    const { error } = await secret.auth.admin.deleteUser(userId);
    if (error)
      return {
        message: "Não foi possível excluir o usuário agora.",
        success: false as const,
      };
    return { success: true as const };
  } catch {
    return {
      message: "Não foi possível excluir o usuário agora.",
      success: false as const,
    };
  }
}

export async function markPasswordInitialized(userId: string) {
  const secret = createSecretClient();
  const { data, error } = await secret
    .from("user_profiles")
    .update({ password_initialized_at: new Date().toISOString() })
    .eq("user_id", userId)
    .is("password_initialized_at", null)
    .select("user_id")
    .maybeSingle();
  return !error && data?.user_id === userId;
}
