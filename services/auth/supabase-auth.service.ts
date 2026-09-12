import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { AuthGateway } from "@/modules/auth/domain/auth";

export type AuthState =
  | { status: "authenticated" }
  | { status: "anonymous" }
  | { status: "configuration_error" }
  | { status: "service_error" };

export function createSupabaseAuthGateway(): AuthGateway {
  return {
    async signInWithPassword({ email, password }) {
      const supabase = await createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (!error) {
        return { success: true };
      }

      const unavailable =
        error.status === 0 ||
        (typeof error.status === "number" && error.status >= 500) ||
        error.name === "AuthRetryableFetchError";

      return {
        reason: unavailable ? "service_error" : "invalid_credentials",
        success: false,
      };
    },
    async signOut() {
      const supabase = await createClient();
      await supabase.auth.signOut({ scope: "local" });
    },
  };
}

export async function getAuthState(): Promise<AuthState> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getClaims();

    if (error) {
      return { status: "anonymous" };
    }

    return data?.claims?.sub
      ? { status: "authenticated" }
      : { status: "anonymous" };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("Configuração pública do Supabase")
    ) {
      return { status: "configuration_error" };
    }

    return { status: "service_error" };
  }
}
