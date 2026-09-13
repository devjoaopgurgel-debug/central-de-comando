"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { LoginFormState } from "@/app/(auth)/login/login-form-state";
import { getSupabaseEnvironmentState } from "@/config/environment";
import { authenticateWithEmail } from "@/modules/auth/application/authenticate-with-email";
import { loginSchema } from "@/schemas/auth.schema";
import { createSupabaseAuthGateway } from "@/services/auth/supabase-auth.service";

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  if (getSupabaseEnvironmentState() !== "configured") {
    return {
      message:
        "A autenticação ainda não foi configurada neste ambiente. Revise as variáveis do Supabase.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await authenticateWithEmail({
    email: parsed.data.email,
    gateway: createSupabaseAuthGateway(),
    password: parsed.data.password,
  });

  if (result.status === "invalid_credentials") {
    return { message: "Email ou senha incorretos." };
  }

  if (result.status === "service_error") {
    return {
      message:
        "Não foi possível acessar o serviço de autenticação. Tente novamente.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/unidades");
}
