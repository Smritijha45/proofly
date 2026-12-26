import type { Metadata } from "next";
import { requireAuthenticatedContext } from "@/lib/auth";
import { SettingsPanel } from "@/components/dashboard/settings-panel";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  return (
    <SettingsPanel
      userId={ctx.user.id}
      userEmail={ctx.user.email || ""}
      createdAt={ctx.user.created_at}
      initialProfile={ctx.profile}
      subscription={ctx.subscription}
    />
  );
}
