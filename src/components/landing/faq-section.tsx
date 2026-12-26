"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "How does Proofly fit alongside GitHub or LinkedIn?",
    a: "Keep your code on GitHub and your network on LinkedIn. Proofly fills the gap between them—giving hiring managers and prospective clients a readable account of the problem you solved, the decisions you made, and feedback from the people you built it for.",
  },
  {
    q: "Do clients need an account to leave a testimonial?",
    a: "No. Generate an expiring request link from your dashboard and send it over email or Slack. Clients submit feedback directly without signing up, and it waits in your pending queue until you approve it.",
  },
  {
    q: "How are client request links and emails protected?",
    a: "Request tokens use 256-bit cryptographic randomness, are stored only as SHA-256 hashes, expire automatically, and accept a single submission. Private client emails are excluded from public queries and never rendered on public pages.",
  },
  {
    q: "Can I keep projects private while writing them?",
    a: "Yes. New projects start as drafts visible only inside your dashboard. You can attach screenshots, refine the narrative, and publish or unpublish at any point.",
  },
  {
    q: "Can I link directly to a single case study?",
    a: "Every published project gets its own clean route under your public profile (/p/username/project-slug), making it easy to drop the most relevant project directly into a proposal or application.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-white cursor-pointer"
            >
              <span className="text-[15px] font-medium text-[#ECEEF2]">
                {item.q}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-[#8E95A2] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#ECEEF2]"
                )}
              />
            </button>
            {isOpen && (
              <div className="max-w-2xl pb-5 text-sm leading-relaxed text-[#8E95A2] animate-fade-up">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
