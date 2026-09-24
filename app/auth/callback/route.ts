import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const destination = new URL("/login", request.url);
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && (next === "/redefinir-senha" || next === "/definir-senha" || next === "/perfil")) {
      destination.pathname = next;
      return NextResponse.redirect(destination);
    }
  }

  destination.searchParams.set("reason", "recovery");
  return NextResponse.redirect(destination);
}
