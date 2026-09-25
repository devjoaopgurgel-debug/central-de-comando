"use server";

import { redirect, RedirectType } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { passwordConfirmationSchema } from "@/schemas/user-account.schema";
import { markPasswordInitialized } from "@/services/auth/user-profiles.service";

export type SetupPasswordFormState = {
  fieldErrors?: { password?: string[]; passwordConfirmation?: string[] };
  message?: string;
};

export async function setupPasswordAction(
  _previousState: SetupPasswordFormState,
  formData: FormData,
): Promise<SetupPasswordFormState> {
  const parsed = passwordConfirmationSchema.safeParse({
    password: formData.get("password"),
    passwordConfirmation: formData.get("passwordConfirmation"),
  });
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) {
    return {
      message:
        "Sua sessão de primeiro acesso não é válida. Solicite um novo link ao administrador.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("password_initialized_at, role, user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError || !profile || profile.role !== "USER") {
    return {
      message:
        "Não foi possível validar seu primeiro acesso. Tente novamente mais tarde.",
    };
  }
  if (profile.password_initialized_at) {
    await supabase.auth.signOut({ scope: "local" });
    redirect("/definir-senha?reason=completed", RedirectType.replace);
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error)
    return {
      message:
        "Não foi possível definir sua senha. Peça um novo link ao administrador.",
    };
  const initialized = await markPasswordInitialized(data.user.id);
  if (!initialized)
    return {
      message:
        "A senha foi atualizada, mas não foi possível concluir o primeiro acesso. Entre em contato com o administrador.",
    };

  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });
  if (signOutError) {
    redirect("/definir-senha?reason=finalization", RedirectType.replace);
  }

  redirect("/login?reason=first-access-complete", RedirectType.replace);
}
