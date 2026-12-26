import type { Metadata } from "next";
import { requireAuthenticatedContext } from "@/lib/auth";
import { ProfileEditor } from "@/components/dashboard/profile-editor";

export const metadata: Metadata = {
  title: "Public Profile",
};

export default async function DashboardProfilePage() {
  const ctx = await requireAuthenticatedContext();
  if (!ctx.configured || !ctx.user) return null;

  return <ProfileEditor userId={ctx.user.id} initialProfile={ctx.profile} />;
}
