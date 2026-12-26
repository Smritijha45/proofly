"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, Lock, ExternalLink, FileCode2, MessageSquareQuote, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

type PreviewTab = "case-study" | "testimonial" | "profile";

const TABS: { id: PreviewTab; label: string; icon: typeof FileCode2 }[] = [
  { id: "case-study", label: "Case study", icon: FileCode2 },
  { id: "testimonial", label: "Client link", icon: MessageSquareQuote },
  { id: "profile", label: "Public profile", icon: Globe },
];

export function ProductPreview() {
  const [active, setActive] = useState<PreviewTab>("case-study");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative mx-auto mt-14 max-w-5xl">
      <div className="pointer-events-none absolute -inset-x-10 -top-6 h-40 rounded-full bg-[#7C9CFF]/[0.09] blur-3xl" />

      <div className="relative overflow-hidden rounded-[18px] border border-white/[0.11] bg-[#0F1116]/90 shadow-[0_40px_110px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl">
        {/* Window chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#101216] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.14]" />
            <span className="ml-3 hidden font-mono text-[11px] text-[#666D79] sm:inline">
              proofly.app / p / sample-preview
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#08090B]/70 p-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer sm:px-3 sm:text-xs",
                  active === id
                    ? "bg-[#1B1F27] text-[#F5F6F8]"
                    : "text-[#9298A5] hover:text-[#F5F6F8]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          <span className="hidden rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#666D79] md:inline">
            Interactive Preview
          </span>
        </div>

        {/* Content */}
        <div className="min-h-[380px] p-5 sm:p-8">
          {active === "case-study" && (
            <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-center">
              <div className="overflow-hidden rounded-xl border border-white/[0.09] bg-[#08090B]">
                <Image
                  src="/images/example-ledger.jpg"
                  alt="Sample ledger reconciliation case study dashboard interface"
                  width={1200}
                  height={675}
                  className="aspect-[16/9] w-full object-cover"
                  priority
                />
              </div>

              <div className="space-y-5 text-left">
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-[#7C9CFF]/30 bg-[#7C9CFF]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#A9B9FF]">
                    Backend & API
                  </span>
                  <span className="text-xs text-[#666D79]">Sample Case Study</span>
                </div>

                <div>
                  <h3 className="text-xl font-semibold tracking-tight text-[#F5F6F8]">
                    Automated Ledger Reconciliation & Observability
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9298A5]">
                    Replaces overnight manual CSV matching with an idempotent double-entry pipeline, SQL integrity constraints, and live latency views.
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-white/[0.08] pt-4 text-xs">
                  <div className="flex gap-3">
                    <span className="w-16 shrink-0 font-mono uppercase tracking-wider text-[#666D79]">
                      Problem
                    </span>
                    <span className="text-[#C4C9D4]">
                      Mismatched settlement batches delayed finance reconciliation every morning.
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="w-16 shrink-0 font-mono uppercase tracking-wider text-[#666D79]">
                      Stack
                    </span>
                    <span className="text-[#C4C9D4]">
                      TypeScript · Next.js · PostgreSQL · Redis · Stripe API
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {active === "testimonial" && (
            <div className="mx-auto max-w-2xl py-4 text-left">
              <div className="rounded-2xl border border-white/[0.09] bg-[#15181E] p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7C9CFF]/30 bg-[#7C9CFF]/10 text-[#A9B9FF]">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#F5F6F8]">
                        One-time testimonial request link
                      </p>
                      <p className="text-xs text-[#666D79]">
                        SHA-256 hashed at rest · No client account required
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                    Expires in 14d
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/[0.09] bg-[#0B0D11] px-3.5 py-2.5">
                  <span className="flex-1 truncate font-mono text-xs text-[#9298A5]">
                    https://proofly.app/request/9f4c2a8e...k71x
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#1B1F27] px-2.5 py-1 text-xs font-medium text-[#F5F6F8] hover:bg-[#232833] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[
                    { step: "01", title: "Send link", desc: "Share once with your client" },
                    { step: "02", title: "Review", desc: "Client submits project feedback" },
                    { step: "03", title: "Approve", desc: "Publish only what you approve" },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="rounded-xl border border-white/[0.07] bg-[#101216] p-3.5"
                    >
                      <span className="font-mono text-[10px] text-[#7C9CFF]">{item.step}</span>
                      <p className="mt-1 text-sm font-medium text-[#F5F6F8]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#666D79]">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "profile" && (
            <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr] items-start text-left">
              <div className="rounded-2xl border border-white/[0.09] bg-[#15181E] p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.12] bg-[#1B1F27] text-sm font-semibold text-[#A9B9FF]">
                  SP
                </div>
                <h4 className="mt-4 text-lg font-semibold text-[#F5F6F8]">
                  Sample Profile
                </h4>
                <p className="text-xs text-[#9298A5]">
                  Full-Stack Engineer & Independent Consultant
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#666D79]">
                  Placeholder layout demonstrating how your bio, skills, and verified case studies appear on one clean URL.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {["TypeScript", "Next.js", "PostgreSQL", "Supabase"].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#C4C9D4]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    title: "Database Schema Diff Inspector",
                    cat: "Developer Tool",
                    tech: "React · PostgreSQL · AST",
                  },
                  {
                    title: "Edge Checkout Orchestrator",
                    cat: "E-commerce",
                    tech: "Next.js · Edge Runtime · Webhooks",
                  },
                ].map((proj) => (
                  <div
                    key={proj.title}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#15181E] px-5 py-4"
                  >
                    <div>
                      <span className="text-[11px] text-[#A9B9FF]">{proj.cat}</span>
                      <p className="mt-0.5 text-sm font-medium text-[#F5F6F8]">{proj.title}</p>
                      <p className="mt-1 font-mono text-[11px] text-[#666D79]">{proj.tech}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#666D79]" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
