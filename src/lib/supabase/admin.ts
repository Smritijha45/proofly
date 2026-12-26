import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isAdminSupabaseConfigured } from "@/lib/env";

/**
 * Server-only privileged Supabase client using the service_role key.
 * ONLY use in trusted server routes/actions (e.g., validating hashed testimonial tokens,
 * enforcing rate limits, recording anonymous view events, processing verified webhooks).
 */
export function createAdminClient() {
  if (!isAdminSupabaseConfigured()) {
    throw new Error(
      "Supabase admin client is not configured. Set SUPABASE_SERVICE_ROLE_KEY on the server."
    );
  }

  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
