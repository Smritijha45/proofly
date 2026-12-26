import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  MessageSquareQuote,
  Share2,
  X,
} from "lucide-react";
import { MarketingNavbar } from "@/components/landing/navbar";
import { ProductPreview } from "@/components/landing/product-preview";
import { FaqSection } from "@/components/landing/faq-section";
import { ProoflyLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SAMPLE_CASE_STUDIES } from "@/lib/sample-cases";

const FEATURES = [
  {
    icon: FileText,
    title: "Structured case studies",
    description:
      "Frame every build around the real problem, architectural solution, implementation details, and concrete outcomes.",
  },
  {
    icon: MessageSquareQuote,
    title: "Client-backed testimonials",
    description:
      "Send a one-time hashed link to clients—no login required—then review, approve, or reject before anything goes live.",
  },
  {
    icon: Globe,
    title: "Editorial public profile",
    description:
      "Unify your bio, core stack, published case studies, and approved feedback under one fast, SEO-ready URL.",
  },
  {
    icon: Share2,
    title: "Shareable project pages",
    description:
      "Send hiring managers or prospective clients directly to the exact case study that proves you have solved their problem.",
  },
  {
    icon: ImageIcon,
    title: "High-resolution screenshots",
    description:
      "Upload cover visuals and product galleries backed by secure owner-scoped storage.",
  },
  {
    icon: Layers,
    title: "Skills & stack clarity",
    description:
      "Connect technologies to the real projects where you shipped them instead of listing disconnected keyword badges.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Create a project",
    description: "Add the title, summary, category, live URL, repository link, and technologies used.",
  },
  {
    number: "02",
    title: "Build the case study",
    description: "Document the problem you solved, the approach you chose, key outcomes, and product screenshots.",
  },
  {
    number: "03",
    title: "Request client feedback",
    description: "Generate a secure, expiring testimonial link and share it with the stakeholder you built for.",
  },
  {
    number: "04",
    title: "Publish and share",
    description: "Approve feedback, toggle the project live, and share your Proofly URL anywhere credibility matters.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#08090B] text-[#F5F6F8]">
      <MarketingNavbar />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden pb-24 pt-20 sm:pt-28 lg:pb-32">
          <div className="pointer-events-none absolute inset-0 hero-glow" />
          <div className="pointer-events-none absolute inset-0 grid-pattern opacity-80" />

          <div className="relative mx-auto max-w-6xl px-6 text-center">
            <Badge variant="accent" className="mb-6 px-3.5 py-1 text-xs">
              Built for developers, freelancers & independent builders
            </Badge>

            <h1 className="mx-auto max-w-4xl text-4xl font-semibold tracking-[-0.035em] text-[#F5F6F8] sm:text-6xl lg:text-[68px] lg:leading-[1.06]">
              Show the work.
              <br />
              <span className="font-serif font-normal italic text-[#A9B9FF]">
                Not just the words.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#9298A5] sm:text-lg">
              Turn your projects into beautiful case studies, collect real client testimonials and build professional credibility through proof of work.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <Button asChild size="xl" variant="default">
                <Link href="/signup">
                  Create your Proofly
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="secondary">
                <Link href="#examples">Explore examples</Link>
              </Button>
            </div>

            <ProductPreview />
          </div>
        </section>

        {/* PROBLEM */}
        <section className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                Why Proofly exists
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                Resumes summarize claims. Clients want to inspect how you think.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#9298A5]">
                Traditional profiles scatter your credibility across PDF bullets, raw repositories, and buried chat praise. When someone evaluates you for serious work, none of it tells the complete story.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.08] bg-[#101216] p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-[#666D79]">
                  Ordinary portfolio & resume
                </p>
                <ul className="mt-6 space-y-4 text-sm text-[#9298A5]">
                  {[
                    "Two-line bullet points stripped of architectural context",
                    "Screenshots with no explanation of constraints or trade-offs",
                    "Testimonials pasted as unverified text screenshots",
                    "Fragmented links that force reviewers to piece together your work",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03] text-[#666D79]">
                        <X className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#7C9CFF]/25 bg-gradient-to-b from-[#161B26] to-[#101216] p-8">
                <p className="font-mono text-xs uppercase tracking-wider text-[#A9B9FF]">
                  Proofly proof-of-work
                </p>
                <ul className="mt-6 space-y-4 text-sm text-[#E4E7EE]">
                  {[
                    "Editorial case studies detailing problem, solution, and implementation",
                    "Visual galleries anchored directly inside each project narrative",
                    "Client feedback collected through private, expiring one-time links",
                    "One calm, shareable URL built to earn trust in minutes",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#7C9CFF]/30 bg-[#7C9CFF]/15 text-[#A9B9FF]">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                Product
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                Everything needed to turn shipped work into lasting credibility.
              </h2>
            </div>

            <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="bg-[#0E1014] p-8 transition-colors duration-200 hover:bg-[#13161C]"
                >
                  <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-[#15181E] text-[#A9B9FF]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-[#F5F6F8]">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9298A5]">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                How it works
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                From finished project to shareable proof in four calm steps.
              </h2>
            </div>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  className="rounded-2xl border border-white/[0.08] bg-[#101216] p-6"
                >
                  <span className="font-mono text-xs text-[#7C9CFF]">{step.number}</span>
                  <h3 className="mt-4 text-base font-semibold text-[#F5F6F8]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9298A5]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EXAMPLES */}
        <section id="examples" className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                  Example showcase
                </p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                  See how structured case studies read on Proofly.
                </h2>
              </div>
              <span className="text-xs text-[#666D79]">
                Illustrative sample previews
              </span>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {SAMPLE_CASE_STUDIES.map((study) => (
                <Link
                  key={study.slug}
                  href={`/examples/${study.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101216] transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.18] hover:bg-[#15181E]"
                >
                  <div className="relative overflow-hidden border-b border-white/[0.07] bg-[#08090B]">
                    <Image
                      src={study.coverImage}
                      alt={study.title}
                      width={960}
                      height={540}
                      className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#A9B9FF]">
                        {study.category}
                      </span>
                      <span className="rounded-full border border-white/[0.09] px-2 py-0.5 text-[10px] text-[#666D79]">
                        Sample
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-[#F5F6F8]">
                      {study.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#9298A5]">
                      {study.description}
                    </p>
                    <div className="mt-auto pt-5 flex items-center justify-between text-xs font-medium text-[#C4C9D4]">
                      <span>Read sample write-up</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                Pricing
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                Simple plans designed to grow with your body of work.
              </h2>
              <p className="mt-3 text-sm text-[#9298A5]">
                Start free today. Online billing for Pro is prepared for Razorpay integration and is not yet active.
              </p>
            </div>

            <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
              {/* Free */}
              <div className="flex flex-col rounded-2xl border border-white/[0.09] bg-[#101216] p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#F5F6F8]">Free</h3>
                  <Badge>Available now</Badge>
                </div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight text-[#F5F6F8]">
                    $0
                  </span>
                  <span className="text-sm text-[#666D79]">/ month</span>
                </div>
                <p className="mt-2 text-sm text-[#9298A5]">
                  Everything required to publish your first proof-of-work profile.
                </p>

                <ul className="mt-8 space-y-3.5 text-sm text-[#C4C9D4]">
                  {[
                    "One public profile (/p/username)",
                    "Up to 3 project case studies",
                    "Basic minimal profile template",
                    "Secure testimonial request links",
                    "Proofly footer attribution",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <Check className="h-4 w-4 shrink-0 text-[#7C9CFF]" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <Button asChild variant="secondary" size="lg" className="w-full">
                    <Link href="/signup">Start free</Link>
                  </Button>
                </div>
              </div>

              {/* Pro */}
              <div className="relative flex flex-col rounded-2xl border border-[#7C9CFF]/30 bg-gradient-to-b from-[#171C28] to-[#101216] p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[#F5F6F8]">Pro</h3>
                  <Badge variant="accent">Billing coming soon</Badge>
                </div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-4xl font-semibold tracking-tight text-[#F5F6F8]">
                    $12
                  </span>
                  <span className="text-sm text-[#666D79]">/ month (planned)</span>
                </div>
                <p className="mt-2 text-sm text-[#9298A5]">
                  For active freelancers and consultants winning higher-trust work.
                </p>

                <ul className="mt-8 space-y-3.5 text-sm text-[#E4E7EE]">
                  {[
                    "Unlimited project case studies",
                    "Editorial & showcase profile templates",
                    "Unlimited testimonial requests",
                    "Advanced profile customization",
                    "Profile & project view analytics",
                    "Remove Proofly branding",
                  ].map((feat) => (
                    <li key={feat} className="flex items-center gap-3">
                      <Check className="h-4 w-4 shrink-0 text-[#A9B9FF]" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <Button asChild variant="accent" size="lg" className="w-full">
                    <Link href="/signup?plan=pro">Join free until launch</Link>
                  </Button>
                  <p className="mt-2.5 text-center text-[11px] text-[#666D79]">
                    No card required · Payment processing is not enabled yet
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-white/[0.07] py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#7C9CFF]">
                FAQ
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.025em] text-[#F5F6F8] sm:text-4xl">
                Questions, answered clearly.
              </h2>
            </div>

            <FaqSection />
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="border-t border-white/[0.07] py-24">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#F5F6F8] sm:text-5xl">
              Your best work deserves better than a PDF line item.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[#9298A5]">
              Create your Proofly workspace, document the systems you have built, and let real client feedback speak beside them.
            </p>
            <div className="mt-8 flex justify-center">
              <Button asChild size="xl" variant="default">
                <Link href="/signup">
                  Create your Proofly
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] bg-[#08090B] py-12">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <ProoflyLogo size="sm" />
            <p className="mt-2 text-xs text-[#666D79]">
              Show the work. Not just the words.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9298A5]">
            <Link href="/#features" className="hover:text-[#F5F6F8]">
              Product
            </Link>
            <Link href="/#how-it-works" className="hover:text-[#F5F6F8]">
              How it works
            </Link>
            <Link href="/#examples" className="hover:text-[#F5F6F8]">
              Examples
            </Link>
            <Link href="/#pricing" className="hover:text-[#F5F6F8]">
              Pricing
            </Link>
            <Link href="/login" className="hover:text-[#F5F6F8]">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
