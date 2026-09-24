"use server";

import { getApplicationUrl } from "@/services/auth/user-profiles.service";
import { createClient } from "@/lib/supabase/server";
import { passwordRecoverySchema } from "@/schemas/user-account.schema";

export type PasswordRecoveryFormState = { fieldErrors?: { email?: string[] }; sent?: boolean };

export async function requestPasswordRecoveryAction(
  _previousState: PasswordRecoveryFormState,
  formData: FormData,
): Promise<PasswordRecoveryFormState> {
  const parsed = passwordRecoverySchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  try {
    const supabase = await createClient();
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${getApplicationUrl()}/redefinir-senha`,
    });
  } catch {
    // A mesma resposta evita revelar se a conta existe ou se o envio falhou.
  }
  return { sent: true };
}
