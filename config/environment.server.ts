import "server-only";

import { getSupabaseEnvironmentState } from "@/config/environment";
import { supabaseServerEnvironmentSchema } from "@/schemas/environment.schema";

export type ServerEnvironmentState = "configured" | "invalid" | "missing";

function readServerEnvironment() {
  return {
    SUPABASE_RUBENS_EMAIL: process.env.SUPABASE_RUBENS_EMAIL,
  };
}

export function getServerEnvironmentState(): ServerEnvironmentState {
  if (getSupabaseEnvironmentState() !== "configured") {
    return getSupabaseEnvironmentState();
  }

  const environment = readServerEnvironment();

  if (!environment.SUPABASE_RUBENS_EMAIL) {
    return "missing";
  }

  return supabaseServerEnvironmentSchema.safeParse(environment).success
    ? "configured"
    : "invalid";
}

export function getRubensInternalEmail(): string {
  const result = supabaseServerEnvironmentSchema.safeParse(
    readServerEnvironment(),
  );

  if (!result.success) {
    throw new Error(
      "Identificador interno de autenticação ausente ou inválido.",
    );
  }

  return result.data.SUPABASE_RUBENS_EMAIL;
}
