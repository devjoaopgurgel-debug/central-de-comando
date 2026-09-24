"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { verifyCurrentUserPassword } from "@/lib/supabase/reauthenticate";
import { emailChangeSchema, inviteUserSchema, passwordChangeSchema } from "@/schemas/user-account.schema";
import { createManagedUser, deleteManagedUser, regeneratePasswordSetupLink } from "@/services/auth/user-profiles.service";

export type PasswordChangeFormState = {
  fieldErrors?: { currentPassword?: string[]; password?: string[]; passwordConfirmation?: string[] };
  message?: string;
  success?: boolean;
};

export type InviteUserFormState = {
  fieldErrors?: { displayName?: string[]; email?: string[] };
  message?: string;
  setupLink?: string;
  success?: boolean;
};

export type EmailChangeFormState = {
  confirmationRequired?: boolean;
  currentEmail?: string;
  fieldErrors?: { email?: string[] };
  message?: string;
  success?: boolean;
};

function emailChangeErrorMessage(message: string) {
  const normalizedMessage = message.toLocaleLowerCase();

  if (normalizedMessage.includes("already") || normalizedMessage.includes("registered") || normalizedMessage.includes("exists")) {
    return "Esse e-mail já está em uso por outra conta.";
  }

  if (normalizedMessage.includes("session") || normalizedMessage.includes("jwt") || normalizedMessage.includes("not authenticated")) {
    return "Sua sessão expirou. Entre novamente para continuar.";
  }

  return "Não foi possível solicitar a alteração de e-mail agora. Tente novamente.";
}

export async function changeOwnEmailAction(
  _previousState: EmailChangeFormState,
  formData: FormData,
): Promise<EmailChangeFormState> {
  const parsed = emailChangeSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  const currentEmail = userData.user?.email;
  if (userError || !userData.user || !currentEmail) {
    return { message: "Sua sessão expirou. Entre novamente para continuar." };
  }

  const nextEmail = parsed.data.email.toLocaleLowerCase();
  if (currentEmail.toLocaleLowerCase() === nextEmail) {
    return { fieldErrors: { email: ["Informe um e-mail diferente do atual."] } };
  }

  const applicationUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const { data, error } = await supabase.auth.updateUser(
    { email: nextEmail },
    { emailRedirectTo: `${applicationUrl}/auth/callback?next=/perfil` },
  );
  if (error) return { message: emailChangeErrorMessage(error.message) };

  const changedImmediately = data.user?.email?.toLocaleLowerCase() === nextEmail;
  revalidatePath("/perfil");

  return {
    confirmationRequired: !changedImmediately,
    currentEmail: changedImmediately ? nextEmail : currentEmail,
    success: true,
  };
}

export async function changePasswordAction(
  _previousState: PasswordChangeFormState,
  formData: FormData,
): Promise<PasswordChangeFormState> {
  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    passwordConfirmation: formData.get("passwordConfirmation"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { message: "Sua sessão expirou. Entre novamente para continuar." };
  const verified = await verifyCurrentUserPassword({
    email: data.user.email,
    expectedUserId: data.user.id,
    password: parsed.data.currentPassword,
  });
  if (!verified) return { fieldErrors: { currentPassword: ["A senha atual está incorreta."] } };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { message: "Não foi possível alterar a senha agora. Tente novamente." };
  return { success: true };
}

export async function inviteUserAction(
  _previousState: InviteUserFormState,
  formData: FormData,
): Promise<InviteUserFormState> {
  const parsed = inviteUserSchema.safeParse({
    displayName: formData.get("displayName") || undefined,
    email: formData.get("email"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const result = await createManagedUser(parsed.data);
  if (!result.success) return { message: result.message };
  revalidatePath("/perfil/usuarios");
  return { setupLink: result.setupLink, success: true };
}

export async function regeneratePasswordSetupLinkAction(userId: string) {
  const result = await regeneratePasswordSetupLink(userId);
  return result.success ? { setupLink: result.setupLink, success: true } : { message: result.message, success: false };
}

export async function deleteManagedUserAction(userId: string) {
  const result = await deleteManagedUser(userId);
  if (result.success) revalidatePath("/perfil/usuarios");
  return result;
}
