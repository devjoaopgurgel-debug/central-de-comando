"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { endSession } from "@/modules/auth/application/manage-session";
import { createSupabaseAuthGateway } from "@/services/auth/supabase-auth.service";

export async function logoutAction() {
  try {
    await endSession(createSupabaseAuthGateway());
  } finally {
    revalidatePath("/", "layout");
    redirect("/login");
  }
}
