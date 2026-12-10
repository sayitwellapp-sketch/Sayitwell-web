import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role client for the mobile app Supabase project
 * (subscriptions, profiles, takes, …). Server only.
 *
 * Falls back to the main admin project when APP_* vars are unset,
 * so local setups with a single project keep working.
 */
export function createAppClient(): SupabaseClient {
  const url =
    process.env.APP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.APP_SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing app Supabase service-role configuration");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
