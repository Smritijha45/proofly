"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  FolderKanban,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn, getInitials } from "@/lib/utils";
import type { Profile } from "@/lib/types";
import { ProoflyLogo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/projects", label: "My Projects", icon: FolderKanban },
  { href: "/dashboard/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/dashboard/profile", label: "Public Profile", icon: Globe },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  userEmail,
  profile,
  children,
}: {
  userEmail: string;
  profile: Profile | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const displayName = profile?.full_name || userEmail.split("@")[0] || "Account";
  const handle = profile?.username ? `@${profile.username}` : "Unclaimed handle";

  async function handleLogout() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success("Signed out.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-14 items-center justify-between border-b border-white/[0.07] px-4">
          <ProoflyLogo href="/dashboard" size="sm" />
          <button
            type="button"
            className="rounded-md p-1.5 text-[#8E95A2] transition-colors hover:bg-white/[0.05] hover:text-[#ECEEF2] lg:hidden cursor-pointer"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="mt-3 space-y-0.5 px-2.5" aria-label="Dashboard navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[#171A20] text-[#ECEEF2] border border-white/[0.08]"
                    : "text-[#8E95A2] border border-transparent hover:bg-white/[0.035] hover:text-[#ECEEF2]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#ECEEF2]" : "text-[#5C626E]"
                  )}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {profile?.username && (
          <div className="mt-5 px-2.5">
            <Link
              href={`/p/${profile.username}`}
              target="_blank"
              className="flex items-center justify-between rounded-lg border border-white/[0.07] bg-[#0C0E11] px-3 py-2 text-xs text-[#A8AFBC] transition-colors hover:border-white/[0.15] hover:text-[#ECEEF2]"
            >
              <span className="truncate font-mono">/p/{profile.username}</span>
              <ExternalLink className="h-3 w-3 shrink-0 text-[#5C626E]" />
            </Link>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-2.5">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.045] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9BB0D3]/40"
            >
              <Avatar className="h-8 w-8 border-white/[0.1]">
                {profile?.avatar_url ? (
                  <AvatarImage src={profile.avatar_url} alt={displayName} />
                ) : null}
                <AvatarFallback className="bg-[#171A20] text-[11px] text-[#C8CDD6]">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-[#ECEEF2]">
                  {displayName}
                </p>
                <p className="truncate font-mono text-[11px] text-[#5C626E]">
                  {handle}
                </p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5C626E]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel className="truncate font-normal lowercase text-[#8E95A2]">
              {userEmail}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <Globe className="h-3.5 w-3.5 text-[#8E95A2]" />
                Edit public profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings className="h-3.5 w-3.5 text-[#8E95A2]" />
                Account settings
              </Link>
            </DropdownMenuItem>
            {profile?.username && (
              <DropdownMenuItem asChild>
                <Link href={`/p/${profile.username}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 text-[#8E95A2]" />
                  View live profile
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-rose-300 focus:bg-rose-500/10 focus:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#07080A] text-[#ECEEF2]">
      {/* Desktop frosted sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/[0.07] bg-[#0A0C0F]/90 backdrop-blur-xl lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="dialog-overlay fixed inset-0 bg-black/70 backdrop-blur-[4px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] border-r border-white/[0.09] bg-[#0A0C0F]/95 backdrop-blur-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-60">
        <header className="glass-nav sticky top-0 z-30 flex h-14 items-center justify-between px-4 sm:px-6 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/[0.09] p-1.5 text-[#C8CDD6] hover:bg-white/[0.05] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <ProoflyLogo href="/dashboard" size="sm" />
          </div>
          {profile?.username && (
            <Link
              href={`/p/${profile.username}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.09] bg-[#14171D] px-2.5 py-1 text-xs text-[#C8CDD6]"
            >
              Live
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-7 sm:px-8 sm:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}
