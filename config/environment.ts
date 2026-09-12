import { supabasePublicEnvironmentSchema } from "@/schemas/environment.schema";

export type SupabaseEnvironmentState = "configured" | "invalid" | "missing";

export type SupabasePublicConfig = {
  publishableKey: string;
  url: string;
};

function readSupabasePublicEnvironment() {
  return {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

export function getSupabaseEnvironmentState(): SupabaseEnvironmentState {
  const environment = readSupabasePublicEnvironment();
  const hasAnyValue = Object.values(environment).some(Boolean);

  if (!hasAnyValue) {
    return "missing";
  }

  return supabasePublicEnvironmentSchema.safeParse(environment).success
    ? "configured"
    : "invalid";
}

export function getSupabasePublicConfig(): SupabasePublicConfig {
  const result = supabasePublicEnvironmentSchema.safeParse(
    readSupabasePublicEnvironment(),
  );

  if (!result.success) {
    const invalidFields = result.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");

    throw new Error(
      `Configuração pública do Supabase ausente ou inválida: ${invalidFields}.`,
    );
  }

  return {
    publishableKey: result.data.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    url: result.data.NEXT_PUBLIC_SUPABASE_URL,
  };
}
