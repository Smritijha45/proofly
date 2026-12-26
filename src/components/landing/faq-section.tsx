"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "How is Proofly different from a normal portfolio or LinkedIn?",
    a: "Resumes list bullet points and generic portfolios show static thumbnails. Proofly structures each project as a clear engineering case study—problem, solution, implementation details, stack, screenshots, and outcomes—paired directly with approved client feedback.",
  },
  {
    q: "Do clients need an account to leave a testimonial?",
    a: "No. You generate a unique, expiring request link from your dashboard and share it with your client. They open the link, submit feedback directly, and it waits in your dashboard until you approve or reject it.",
  },
  {
    q: "Are client request links and private emails protected?",
    a: "Yes. Request tokens are generated with cryptographically secure randomness, stored only as SHA-256 hashes, expire automatically, and accept one submission. Private client emails are never returned by public queries or displayed on public pages.",
  },
  {
    q: "Is payment processing live for the Pro plan?",
    a: "Not yet. The Free plan covers core case studies and testimonials right away. The pricing section outlines the planned Pro tier, and our backend includes a verified-webhook architecture ready for Razorpay activation in a later release.",
  },
  {
    q: "Can I keep a project private while writing it?",
    a: "Yes. Every project starts as a draft visible only to you. You can upload screenshots, refine the narrative, and publish or unpublish anytime.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl divide-y divide-white/[0.08] rounded-2xl border border-white/[0.09] bg-[#101216]">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02] cursor-pointer"
            >
              <span className="text-[15px] font-medium text-[#F5F6F8]">
                {item.q}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#9298A5] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#A9B9FF]"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-[#9298A5]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
