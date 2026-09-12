import type { AuthGateway } from "@/modules/auth/domain/auth";
import type { AuthState } from "@/services/auth/supabase-auth.service";

export type ProtectedRouteDecision =
  { access: "allow" } | { access: "redirect"; destination: string };

export function decideProtectedRoute(
  environmentConfigured: boolean,
  authState: AuthState,
): ProtectedRouteDecision {
  if (!environmentConfigured || authState.status === "configuration_error") {
    return { access: "redirect", destination: "/login?reason=configuration" };
  }

  if (authState.status !== "authenticated") {
    return { access: "redirect", destination: "/login?reason=session" };
  }

  return { access: "allow" };
}

export async function endSession(gateway: AuthGateway): Promise<void> {
  await gateway.signOut();
}
