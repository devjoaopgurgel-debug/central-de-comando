import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";
import {
  FIRST_ACCESS_DESTINATION,
  getFirstAccessFailureReason,
  getSafeFirstAccessDestination,
  type FirstAccessFailureReason,
} from "@/modules/auth/domain/first-access";

function failureRedirect(
  request: NextRequest,
  reason: FirstAccessFailureReason,
) {
  const destination = new URL(FIRST_ACCESS_DESTINATION, request.url);
  destination.searchParams.set("reason", reason);
  return NextResponse.redirect(destination);
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const next = getSafeFirstAccessDestination(
    request.nextUrl.searchParams.get("next"),
  );

  if (!tokenHash || type !== "recovery") {
    return failureRedirect(request, "invalid");
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "recovery",
    });

    if (error || !data.user) {
      return failureRedirect(request, getFirstAccessFailureReason(error));
    }

    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("password_initialized_at, role, user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (profileError || !profile || profile.role !== "USER") {
      await supabase.auth.signOut({ scope: "local" });
      return failureRedirect(request, "unexpected");
    }

    if (profile.password_initialized_at) {
      await supabase.auth.signOut({ scope: "local" });
      return failureRedirect(request, "completed");
    }

    return NextResponse.redirect(new URL(next, request.url));
  } catch {
    return failureRedirect(request, "unexpected");
  }
}
