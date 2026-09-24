"use server";

import { createClient } from "@/lib/supabase/server";
import { passwordConfirmationSchema } from "@/schemas/user-account.schema";
import { markPasswordInitialized } from "@/services/auth/user-profiles.service";

export type SetupPasswordFormState = { fieldErrors?: { password?: string[]; passwordConfirmation?: string[] }; message?: string; success?: boolean };

export async function setupPasswordAction(_previousState: SetupPasswordFormState, formData: FormData): Promise<SetupPasswordFormState> {
  const parsed = passwordConfirmationSchema.safeParse({ password: formData.get("password"), passwordConfirmation: formData.get("passwordConfirmation") });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { message: "O link para definir a senha expirou. Peça um novo link ao administrador." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { message: "Não foi possível definir sua senha. Peça um novo link ao administrador." };
  const initialized = await markPasswordInitialized(data.user.id);
  if (!initialized) return { message: "A senha foi atualizada, mas não foi possível concluir o primeiro acesso. Entre em contato com o administrador." };
  return { success: true };
}
