import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { getSupabaseEnvironmentState } from "@/config/environment";
import { decideProtectedRoute } from "@/modules/auth/application/manage-session";
import { getAuthState } from "@/services/auth/supabase-auth.service";
import { getCurrentUserProfile } from "@/services/auth/user-profiles.service";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const authState = await getAuthState();
  const decision = decideProtectedRoute(
    getSupabaseEnvironmentState() === "configured",
    authState,
  );

  if (decision.access === "redirect") {
    redirect(decision.destination);
  }

  const profile = await getCurrentUserProfile();
  return <AppShell profile={profile}>{children}</AppShell>;
}
