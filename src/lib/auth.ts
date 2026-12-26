import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Profile, Subscription } from "@/lib/types";

export const getServerSessionContext = cache(async () => {
  if (!isSupabaseConfigured()) {
    return {
      configured: false as const,
      user: null,
      profile: null,
      subscription: null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true as const,
      user: null,
      profile: null,
      subscription: null,
    };
  }

  const [{ data: profile }, { data: subscription }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("subscriptions").select("*").eq("user_id", user.id).maybeSingle(),
  ]);

  return {
    configured: true as const,
    user,
    profile: (profile as Profile | null) ?? null,
    subscription: (subscription as Subscription | null) ?? null,
  };
});

export async function requireAuthenticatedContext() {
  const ctx = await getServerSessionContext();
  if (!ctx.configured) {
    return ctx;
  }
  if (!ctx.user) {
    redirect("/login");
  }
  return ctx;
}
