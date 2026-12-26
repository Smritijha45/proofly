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
import { Badge } from "@/components/ui/badge";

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
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.07]">
          <ProoflyLogo href="/dashboard" size="sm" />
          <button
            type="button"
            className="rounded-lg p-1.5 text-[#9298A5] hover:bg-white/[0.06] hover:text-[#F5F6F8] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="mt-4 space-y-1 px-3" aria-label="Dashboard navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#1B1F27] text-[#F5F6F8] border border-white/[0.08]"
                    : "text-[#9298A5] border border-transparent hover:bg-white/[0.04] hover:text-[#F5F6F8]"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#7C9CFF]" : "text-[#666D79]"
                  )}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {profile?.username && (
          <div className="mt-6 px-3">
            <Link
              href={`/p/${profile.username}`}
              target="_blank"
              className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#101216] px-3.5 py-2.5 text-xs text-[#C4C9D4] transition-colors hover:border-[#7C9CFF]/30 hover:text-[#F5F6F8]"
            >
              <span className="truncate font-mono">/p/{profile.username}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#666D79]" />
            </Link>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.07] p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-white/[0.05] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/40"
            >
              <Avatar className="h-9 w-9">
                {profile?.avatar_url ? (
                  <AvatarImage src={profile.avatar_url} alt={displayName} />
                ) : null}
                <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#F5F6F8]">
                  {displayName}
                </p>
                <p className="truncate font-mono text-[11px] text-[#666D79]">
                  {handle}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#666D79]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span className="truncate lowercase font-normal text-[#9298A5]">
                {userEmail}
              </span>
              <Badge variant={profile?.plan === "pro" ? "accent" : "default"}>
                {profile?.plan === "pro" ? "Pro" : "Free"}
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/profile">
                <Globe className="h-4 w-4 text-[#9298A5]" />
                Edit public profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings">
                <Settings className="h-4 w-4 text-[#9298A5]" />
                Account settings
              </Link>
            </DropdownMenuItem>
            {profile?.username && (
              <DropdownMenuItem asChild>
                <Link href={`/p/${profile.username}`} target="_blank">
                  <ExternalLink className="h-4 w-4 text-[#9298A5]" />
                  View live profile
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-rose-300 focus:text-rose-200 focus:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F5F6F8] flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-[#0B0D11] lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] border-r border-white/[0.09] bg-[#0B0D11]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#08090B]/80 px-4 backdrop-blur-xl sm:px-8 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-white/[0.1] p-2 text-[#C4C9D4] hover:bg-white/[0.05]"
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
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#15181E] px-2.5 py-1.5 text-xs text-[#C4C9D4]"
            >
              Live
              <ExternalLink className="h-3 w-3" />
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
