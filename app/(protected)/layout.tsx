import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { getSupabaseEnvironmentState } from "@/config/environment";
import { decideProtectedRoute } from "@/modules/auth/application/manage-session";
import { getAuthState } from "@/services/auth/supabase-auth.service";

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

  return <AppShell>{children}</AppShell>;
}
