"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { LoginFormState } from "@/app/(auth)/login/login-form-state";
import {
  getRubensInternalEmail,
  getServerEnvironmentState,
} from "@/config/environment.server";
import { authenticateRubens } from "@/modules/auth/application/authenticate-rubens";
import { loginSchema } from "@/schemas/auth.schema";
import { createSupabaseAuthGateway } from "@/services/auth/supabase-auth.service";

export async function loginAction(
  _previousState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  if (getServerEnvironmentState() !== "configured") {
    return {
      message:
        "A autenticação ainda não foi configurada neste ambiente. Revise as variáveis do Supabase.",
    };
  }

  const parsed = loginSchema.safeParse({
    password: formData.get("password"),
    username: formData.get("username"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const result = await authenticateRubens({
    email: getRubensInternalEmail(),
    gateway: createSupabaseAuthGateway(),
    password: parsed.data.password,
    username: parsed.data.username,
  });

  if (result.status === "invalid_credentials") {
    return { message: "Usuário ou senha incorretos." };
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
