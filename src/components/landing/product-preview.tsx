"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, Lock, ArrowUpRight, FileCode2, MessageSquareQuote, Globe } from "lucide-react";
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
    <div className="mx-auto mt-12 max-w-5xl">
      <div className="glass-panel overflow-hidden rounded-xl">
        {/* Window bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0C0E11]/85 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
            <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
            <span className="ml-2.5 hidden font-mono text-[11px] text-[#5C626E] sm:inline">
              proofly.app/p/sample-preview
            </span>
          </div>

          <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.07] bg-[#07080A]/80 p-0.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActive(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer sm:text-xs",
                  active === id
                    ? "bg-[#171A20] text-[#ECEEF2]"
                    : "text-[#8E95A2] hover:text-[#ECEEF2]"
                )}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          <span className="hidden font-mono text-[10px] uppercase tracking-wider text-[#5C626E] md:inline">
            Preview
          </span>
        </div>

        {/* Viewport */}
        <div className="min-h-[340px] p-5 sm:p-7">
          {active === "case-study" && (
            <div className="grid items-center gap-7 animate-fade-up lg:grid-cols-[1.2fr_0.8fr]">
              <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#07080A]">
                <Image
                  src="/images/example-ledger.jpg"
                  alt="Sample ledger reconciliation case study dashboard"
                  width={1200}
                  height={675}
                  className="aspect-[16/9] w-full object-cover"
                  priority
                />
              </div>

              <div className="space-y-4 text-left">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#8E95A2]">
                  <span>Backend & API</span>
                  <span className="text-[#5C626E]">/</span>
                  <span className="text-[#5C626E]">Sample write-up</span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-[#ECEEF2]">
                    Ledger Reconciliation & API Observability
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#8E95A2]">
                    Replaced overnight CSV scripts with an idempotent double-entry pipeline, SQL integrity constraints, and live latency tracking.
                  </p>
                </div>

                <dl className="space-y-2.5 border-t border-white/[0.07] pt-4 text-xs">
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 font-mono uppercase tracking-wider text-[#5C626E]">
                      Problem
                    </dt>
                    <dd className="text-[#C8CDD6]">
                      Mismatched settlement batches delayed finance reconciliation every morning.
                    </dd>
                  </div>
                  <div className="flex gap-3">
                    <dt className="w-16 shrink-0 font-mono uppercase tracking-wider text-[#5C626E]">
                      Stack
                    </dt>
                    <dd className="font-mono text-[#C8CDD6]">
                      TypeScript · Next.js · PostgreSQL · Redis
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {active === "testimonial" && (
            <div className="mx-auto max-w-2xl py-3 text-left animate-fade-up">
              <div className="rounded-lg border border-white/[0.08] bg-[#111317] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md border border-white/[0.1] bg-[#171A20] text-[#C8CDD6]">
                      <Lock className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#ECEEF2]">
                        One-time client feedback link
                      </p>
                      <p className="text-xs text-[#5C626E]">
                        SHA-256 hashed token · No account required
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-white/[0.09] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#8E95A2]">
                    14d expiry
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#07080A] px-3 py-2">
                  <span className="flex-1 truncate font-mono text-xs text-[#8E95A2]">
                    https://proofly.app/request/9f4c2a8e...k71x
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#171A20] px-2.5 py-1 text-xs font-medium text-[#ECEEF2] transition-colors hover:bg-[#1E222A] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-6 grid gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-3">
                  {[
                    { step: "01", title: "Send once", desc: "Share the private link with your client." },
                    { step: "02", title: "Review", desc: "Submission lands in your pending queue." },
                    { step: "03", title: "Publish", desc: "Only approved quotes go live." },
                  ].map((item) => (
                    <div key={item.step}>
                      <span className="font-mono text-[10px] text-[#5C626E]">{item.step}</span>
                      <p className="mt-1 text-sm font-medium text-[#ECEEF2]">{item.title}</p>
                      <p className="mt-0.5 text-xs text-[#8E95A2]">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "profile" && (
            <div className="grid items-start gap-6 text-left animate-fade-up md:grid-cols-[0.78fr_1.22fr]">
              <div className="rounded-lg border border-white/[0.08] bg-[#111317] p-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.1] bg-[#171A20] text-xs font-semibold text-[#C8CDD6]">
                  SP
                </div>
                <h4 className="mt-4 text-base font-semibold text-[#ECEEF2]">
                  Sample Profile
                </h4>
                <p className="text-xs text-[#8E95A2]">
                  Full-Stack Engineer & Consultant
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#5C626E]">
                  Example layout illustrating how your bio, technical stack, and published case studies sit under one link.
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {["TypeScript", "Next.js", "PostgreSQL"].map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-white/[0.08] bg-white/[0.025] px-2 py-0.5 font-mono text-[10px] text-[#A8AFBC]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-white/[0.07] rounded-lg border border-white/[0.08] bg-[#111317]">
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
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div>
                      <span className="font-mono text-[10px] text-[#8E95A2]">{proj.cat}</span>
                      <p className="mt-0.5 text-sm font-medium text-[#ECEEF2]">{proj.title}</p>
                      <p className="mt-1 font-mono text-[11px] text-[#5C626E]">{proj.tech}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C626E]" />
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
