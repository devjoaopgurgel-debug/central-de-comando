import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "@/config/environment";
import type { Database } from "@/lib/supabase/database.types";

export async function verifyCurrentUserPassword(input: {
  email: string;
  expectedUserId: string;
  password: string;
}) {
  const { publishableKey, url } = getSupabasePublicConfig();
  const authClient = createSupabaseClient<Database>(url, publishableKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
  const { data, error } = await authClient.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  return !error && data.user?.id === input.expectedUserId;
}
