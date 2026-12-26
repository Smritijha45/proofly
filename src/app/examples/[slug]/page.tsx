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
    <div className="min-h-screen bg-[#07080A] text-[#ECEEF2]">
      <MarketingNavbar />

      <article className="mx-auto max-w-4xl px-6 py-14 sm:py-20">
        <Link
          href="/#examples"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#8E95A2] transition-colors hover:text-[#ECEEF2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to example showcase
        </Link>

        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="accent">{study.category}</Badge>
            <Badge variant="warning">Illustrative Sample Preview</Badge>
            <span className="text-xs text-[#5C626E]">{study.timeline}</span>
          </div>

          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.025em] text-[#ECEEF2] sm:text-4xl sm:leading-[1.15]">
            {study.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#8E95A2]">
            {study.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.08] py-4 text-xs text-[#8E95A2]">
            <div>
              <span className="font-medium text-[#ECEEF2]">{study.authorName}</span>
              <span className="mx-2 text-[#5C626E]">·</span>
              <span>{study.authorRole}</span>
            </div>
            <div className="font-mono text-[11px] text-[#5C626E]">
              Sample template layout
            </div>
          </div>
        </header>

        <div className="mt-10 overflow-hidden rounded-xl border border-white/[0.09] bg-[#0C0E11]">
          <Image
            src={study.coverImage}
            alt={study.title}
            width={1280}
            height={720}
            className="aspect-[16/9] w-full object-cover"
            priority
          />
        </div>

        <div className="mt-12 space-y-11">
          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
              01 · The Problem
            </h2>
            <div className="case-prose mt-3.5">
              <p>{study.problem}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
              02 · Solution & Architecture
            </h2>
            <div className="case-prose mt-3.5">
              <p>{study.solution}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
              03 · Implementation Details
            </h2>
            <div className="case-prose mt-3.5">
              <p>{study.implementationDetails}</p>
            </div>
          </section>

          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
              04 · Key Outcomes
            </h2>
            <ul className="mt-4 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {study.outcomes.map((outcome) => (
                <li
                  key={outcome}
                  className="flex items-start gap-3 py-3.5 text-sm text-[#DCE0E7]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#9BB0D3]" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E95A2]">
              05 · Technology Stack
            </h2>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {study.techStack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-white/[0.08] bg-[#111317] px-2.5 py-1 font-mono text-xs text-[#C8CDD6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          <section className="glass-card rounded-xl p-6 sm:p-8">
            <Quote className="h-5 w-5 text-[#8E95A2]" />
            <blockquote className="mt-3.5 font-serif text-xl italic leading-relaxed text-[#ECEEF2] sm:text-2xl">
              “{study.sampleQuote.text}”
            </blockquote>
            <div className="mt-4 text-xs">
              <span className="font-medium text-[#ECEEF2]">
                {study.sampleQuote.author}
              </span>
              <span className="mx-2 text-[#5C626E]">·</span>
              <span className="text-[#8E95A2]">
                {study.sampleQuote.role}, {study.sampleQuote.company}
              </span>
            </div>
          </section>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111317] p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[15px] font-semibold text-[#ECEEF2]">
              Publish your own case study
            </h3>
            <p className="mt-1 text-xs text-[#8E95A2]">
              Structure your shipped work and pair it with client-approved testimonials.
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
