import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnvStatus } from "./env";

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Returns a typed Supabase client using ONLY the public URL and anon/publishable key.
 * Returns null if Supabase credentials are not yet configured in .env.local.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  const status = getSupabaseEnvStatus();
  if (!status.configured || !status.env) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient<Database>(
      status.env.url,
      status.env.publicKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );
  }

  return cachedClient;
}
