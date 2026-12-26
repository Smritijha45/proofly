import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Quote } from "lucide-react";
import { MarketingNavbar } from "@/components/landing/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getSampleCaseStudy, SAMPLE_CASE_STUDIES } from "@/lib/sample-cases";

export async function generateStaticParams() {
  return SAMPLE_CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getSampleCaseStudy(slug);
  if (!study) return { title: "Sample case study not found" };
  return {
    title: `${study.title} (Sample Preview)`,
    description: study.description,
  };
}

export default async function ExampleCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getSampleCaseStudy(slug);

  if (!study) notFound();

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F5F6F8]">
      <MarketingNavbar />

      <article className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
        <Link
          href="/#examples"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#9298A5] transition-colors hover:text-[#F5F6F8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to example showcase
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">{study.category}</Badge>
            <Badge variant="warning">Illustrative Sample Preview</Badge>
            <span className="text-xs text-[#666D79]">{study.timeline}</span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#F5F6F8] sm:text-5xl sm:leading-[1.1]">
            {study.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-[#9298A5]">
            {study.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.08] py-4 text-xs text-[#9298A5]">
            <div>
              <span className="font-medium text-[#F5F6F8]">{study.authorName}</span>
              <span className="mx-2 text-[#666D79]">·</span>
              <span>{study.authorRole}</span>
            </div>
            <div className="font-mono text-[11px] text-[#666D79]">
              Sample template layout
            </div>
          </div>
        </header>

        <div className="mt-10 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101216]">
          <Image
            src={study.coverImage}
            alt={study.title}
            width={1280}
            height={720}
            className="aspect-[16/9] w-full object-cover"
            priority
          />
        </div>

        <div className="mt-14 space-y-12">
          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
              01 · The Problem
            </h2>
            <div className="case-prose mt-4">
              <p>{study.problem}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
              02 · Solution & Architecture
            </h2>
            <div className="case-prose mt-4">
              <p>{study.solution}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
              03 · Implementation Details
            </h2>
            <div className="case-prose mt-4">
              <p>{study.implementationDetails}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
              04 · Key Outcomes
            </h2>
            <ul className="mt-5 grid gap-3">
              {study.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#101216] p-4 text-sm text-[#E4E7EE]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7C9CFF]" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-[#7C9CFF]">
              05 · Technology Stack
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {study.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-white/[0.09] bg-[#15181E] px-3 py-1.5 font-mono text-xs text-[#D6DAE2]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#7C9CFF]/25 bg-gradient-to-br from-[#161B26] to-[#101216] p-7 sm:p-9">
            <Quote className="h-6 w-6 text-[#7C9CFF]/70" />
            <blockquote className="mt-4 font-serif text-2xl italic leading-relaxed text-[#F5F6F8]">
              “{study.sampleQuote.text}”
            </blockquote>
            <div className="mt-5 text-sm">
              <span className="font-medium text-[#F5F6F8]">
                {study.sampleQuote.author}
              </span>
              <span className="mx-2 text-[#666D79]">·</span>
              <span className="text-[#9298A5]">
                {study.sampleQuote.role}, {study.sampleQuote.company}
              </span>
            </div>
          </section>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.09] bg-[#15181E] p-7 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-[#F5F6F8]">
              Publish your own case study like this
            </h3>
            <p className="mt-1 text-sm text-[#9298A5]">
              Build up to 3 structured case studies free on Proofly.
            </p>
          </div>
          <Button asChild>
            <Link href="/signup">
              Create your Proofly
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
