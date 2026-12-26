import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Minus } from "lucide-react";
import { MarketingNavbar } from "@/components/landing/navbar";
import { ProductPreview } from "@/components/landing/product-preview";
import { FaqSection } from "@/components/landing/faq-section";
import { ProoflyLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { SAMPLE_CASE_STUDIES } from "@/lib/sample-cases";

const CAPABILITIES = [
  {
    index: "01",
    title: "Structured case studies",
    description:
      "Frame every shipped project around the real problem, architectural approach, implementation trade-offs, and outcomes.",
  },
  {
    index: "02",
    title: "Client-approved testimonials",
    description:
      "Send a one-time hashed link to stakeholders with no signup required. Review every submission before it appears publicly.",
  },
  {
    index: "03",
    title: "One clean public URL",
    description:
      "Bring your bio, core stack, published write-ups, and approved quotes together under proofly.app/p/username.",
  },
  {
    index: "04",
    title: "Direct project links",
    description:
      "Share an individual case study inside proposals, emails, or applications instead of sending a generic portfolio root.",
  },
  {
    index: "05",
    title: "Screenshots & cover media",
    description:
      "Attach product captures and architecture diagrams directly beside the technical context they illustrate.",
  },
  {
    index: "06",
    title: "Stack tied to real work",
    description:
      "Show where you actually used each technology in production rather than listing isolated keyword badges.",
  },
];

const WORKFLOW = [
  {
    step: "1",
    title: "Add a project",
    description: "Start a draft with the title, category, live link, repository, and stack.",
  },
  {
    step: "2",
    title: "Document the work",
    description: "Outline the problem, solution, implementation notes, outcomes, and screenshots.",
  },
  {
    step: "3",
    title: "Collect feedback",
    description: "Generate a private expiring link so your client can submit a quote directly.",
  },
  {
    step: "4",
    title: "Publish and share",
    description: "Approve feedback, flip the project live, and share your Proofly URL.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#07080A] text-[#ECEEF2]">
      <MarketingNavbar />

      <main>
        {/* HERO */}
        <section className="relative pb-20 pt-16 sm:pt-24 lg:pb-24">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] hero-surface-wash" />

          <div className="relative mx-auto max-w-5xl px-5 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h1 className="text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#ECEEF2] sm:text-[46px] lg:text-[52px]">
                Show the work.{" "}
                <span className="font-serif font-normal italic text-[#C4CCD8]">
                  Not just the words.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-[#8E95A2] sm:text-base">
                Proofly helps developers and freelancers turn completed projects into clear case studies backed by client-approved testimonials.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/signup">
                    Create your Proofly
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="#examples">See examples</Link>
                </Button>
              </div>
            </div>

            <ProductPreview />
          </div>
        </section>

        {/* PROBLEM / APPROACH */}
        <section className="border-t border-white/[0.07] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
                Why it matters
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#ECEEF2] sm:text-3xl">
                Resumes summarize claims. Serious teams look for context.
              </h2>
            </div>

            <div className="mt-10 grid gap-10 border-t border-white/[0.07] pt-8 md:grid-cols-2 md:gap-12">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#5C626E]">
                  Typical resume or portfolio
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-[#8E95A2]">
                  {[
                    "Short bullet points stripped of constraints or trade-offs",
                    "Screenshots with no explanation of how the system works",
                    "Client praise pasted as unverified chat captures",
                    "Scattered links across repos, docs, and old decks",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-3">
                      <Minus className="mt-0.5 h-4 w-4 shrink-0 text-[#5C626E]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#C4D1E6]">
                  With Proofly
                </p>
                <ul className="mt-5 space-y-3.5 text-sm text-[#DCE0E7]">
                  {[
                    "Clear write-ups covering problem, solution, and implementation",
                    "Visual captures anchored directly inside each narrative",
                    "Testimonials gathered via private, single-use request links",
                    "One calm, shareable URL built to complement GitHub and LinkedIn",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB0D3]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT CAPABILITIES */}
        <section id="product" className="border-t border-white/[0.07] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
                Product
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#ECEEF2] sm:text-3xl">
                Built around the work itself.
              </h2>
            </div>

            <div className="mt-10 grid gap-x-12 gap-y-0 border-t border-white/[0.07] sm:grid-cols-2">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.index}
                  className="border-b border-white/[0.07] py-6 transition-colors"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-[#5C626E]">
                      {item.index}
                    </span>
                    <h3 className="text-[15px] font-medium text-[#ECEEF2]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2 pl-7 text-sm leading-relaxed text-[#8E95A2]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="border-t border-white/[0.07] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
                How it works
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#ECEEF2] sm:text-3xl">
                From finished build to shareable proof.
              </h2>
            </div>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW.map((item) => (
                <div key={item.step} className="border-t border-white/[0.12] pt-4">
                  <span className="font-mono text-[11px] text-[#9BB0D3]">
                    Step {item.step}
                  </span>
                  <h3 className="mt-2.5 text-[15px] font-medium text-[#ECEEF2]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#8E95A2]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXAMPLES */}
        <section id="examples" className="border-t border-white/[0.07] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
                  Examples
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#ECEEF2] sm:text-3xl">
                  Sample case study layouts.
                </h2>
              </div>
              <span className="text-xs text-[#5C626E]">
                Illustrative previews
              </span>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {SAMPLE_CASE_STUDIES.map((study) => (
                <Link
                  key={study.slug}
                  href={`/examples/${study.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#111317] transition-colors duration-200 hover:border-white/[0.16] hover:bg-[#14171D]"
                >
                  <div className="overflow-hidden border-b border-white/[0.07] bg-[#07080A]">
                    <Image
                      src={study.coverImage}
                      alt={study.title}
                      width={960}
                      height={540}
                      className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                      <span className="text-[#8E95A2]">{study.category}</span>
                      <span className="text-[#5C626E]">Sample</span>
                    </div>
                    <h3 className="mt-2.5 text-[15px] font-semibold leading-snug tracking-tight text-[#ECEEF2]">
                      {study.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#8E95A2]">
                      {study.description}
                    </p>
                    <div className="mt-auto flex items-center gap-1.5 pt-4 text-xs font-medium text-[#C8CDD6] group-hover:text-[#ECEEF2]">
                      Read sample
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-white/[0.07] py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-6">
            <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
                  FAQ
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#ECEEF2] sm:text-3xl">
                  Common questions.
                </h2>
              </div>
              <FaqSection />
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="border-t border-white/[0.07] py-20">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-5 sm:flex-row sm:items-center sm:px-6">
            <div className="max-w-lg">
              <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#ECEEF2]">
                Document the work you already shipped.
              </h2>
              <p className="mt-2 text-sm text-[#8E95A2]">
                Create your Proofly workspace, publish structured case studies, and attach real client feedback.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href="/signup">
                Create your Proofly
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] bg-[#07080A] py-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-5 px-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <ProoflyLogo size="sm" />
            <span className="text-xs text-[#5C626E]">
              Show the work. Not just the words.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#8E95A2]">
            <Link href="/#product" className="transition-colors hover:text-[#ECEEF2]">
              Product
            </Link>
            <Link href="/#how-it-works" className="transition-colors hover:text-[#ECEEF2]">
              How it works
            </Link>
            <Link href="/#examples" className="transition-colors hover:text-[#ECEEF2]">
              Examples
            </Link>
            <Link href="/login" className="transition-colors hover:text-[#ECEEF2]">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
