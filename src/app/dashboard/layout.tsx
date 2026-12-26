import { redirect } from "next/navigation";
import { getServerSessionContext } from "@/lib/auth";
import { DashboardShell } from "@/components/dashboard/sidebar-shell";
import { SetupRequired } from "@/components/shared/setup-required";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getServerSessionContext();

  if (!ctx.configured) {
    return <SetupRequired />;
  }

  if (!ctx.user) {
    redirect("/login");
  }

  return (
    <DashboardShell
      userEmail={ctx.user.email || ""}
      profile={ctx.profile}
    >
      {children}
    </DashboardShell>
  );
}
