import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Profile } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function formatDate(dateString: string | Date, options?: Intl.DateTimeFormatOptions): string {
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const target = new Date(dateString).getTime();
  if (Number.isNaN(target)) return "";
  const diffSeconds = Math.floor((now - target) / 1000);
  if (diffSeconds < 60) return "just now";
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatDate(dateString);
}

export function safeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getInitials(name: string | null | undefined): string {
  if (!name || !name.trim()) return "P";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface ProfileCompletionItem {
  label: string;
  done: boolean;
  href: string;
}

export function calculateProfileCompletion(
  profile: Profile | null,
  publishedProjectCount: number,
  approvedTestimonialCount: number
): { percent: number; items: ProfileCompletionItem[] } {
  const items: ProfileCompletionItem[] = [
    {
      label: "Claim a public username",
      done: Boolean(profile?.username),
      href: "/dashboard/profile",
    },
    {
      label: "Add your name & headline",
      done: Boolean(profile?.full_name?.trim() && profile?.headline?.trim()),
      href: "/dashboard/profile",
    },
    {
      label: "Write a short bio",
      done: Boolean(profile?.bio && profile.bio.trim().length >= 20),
      href: "/dashboard/profile",
    },
    {
      label: "Upload a profile photo",
      done: Boolean(profile?.avatar_url),
      href: "/dashboard/settings",
    },
    {
      label: "Add skills or social links",
      done: Boolean(
        (profile?.featured_skills && profile.featured_skills.length > 0) ||
          (profile?.social_links &&
            Object.values(profile.social_links).some((v) => Boolean(v && String(v).trim())))
      ),
      href: "/dashboard/profile",
    },
    {
      label: "Publish your first case study",
      done: publishedProjectCount > 0,
      href: "/dashboard/projects/new",
    },
    {
      label: "Approve a client testimonial",
      done: approvedTestimonialCount > 0,
      href: "/dashboard/testimonials",
    },
  ];

  const completed = items.filter((i) => i.done).length;
  return {
    percent: Math.round((completed / items.length) * 100),
    items,
  };
}

export const FREE_PROJECT_LIMIT = 3;

export const PROJECT_CATEGORIES = [
  "Web Application",
  "SaaS Product",
  "Backend & API",
  "Mobile App",
  "Developer Tool",
  "Design System",
  "AI & Data Pipeline",
  "E-commerce",
  "Infrastructure",
  "Open Source",
] as const;

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "app",
  "auth",
  "billing",
  "blog",
  "dashboard",
  "docs",
  "examples",
  "forgot-password",
  "help",
  "legal",
  "login",
  "logout",
  "onboarding",
  "p",
  "pricing",
  "privacy",
  "profile",
  "projects",
  "proofly",
  "request",
  "reset-password",
  "settings",
  "signup",
  "support",
  "terms",
  "testimonials",
]);
