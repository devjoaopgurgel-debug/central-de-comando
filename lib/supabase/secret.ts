import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "@/config/environment";
import type { Database } from "@/lib/supabase/database.types";

/**
 * Client reserved for narrowly-scoped operations that are never callable by
 * the browser. Do not use this client for ordinary reads or writes.
 */
export function createSecretClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY ausente. A exclusão permanente só pode ser concluída no servidor configurado.",
    );
  }

  const { url } = getSupabasePublicConfig();
  return createSupabaseClient<Database>(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}
