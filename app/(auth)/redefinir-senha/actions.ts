"use server";

import { createClient } from "@/lib/supabase/server";
import { passwordConfirmationSchema } from "@/schemas/user-account.schema";

export type ResetPasswordFormState = { fieldErrors?: { password?: string[]; passwordConfirmation?: string[] }; message?: string; success?: boolean };

export async function resetPasswordAction(
  _previousState: ResetPasswordFormState,
  formData: FormData,
): Promise<ResetPasswordFormState> {
  const parsed = passwordConfirmationSchema.safeParse({
    password: formData.get("password"),
    passwordConfirmation: formData.get("passwordConfirmation"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { message: "O link de recuperação expirou. Solicite um novo link." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { message: "Não foi possível redefinir sua senha. Solicite um novo link e tente novamente." };
  return { success: true };
}
