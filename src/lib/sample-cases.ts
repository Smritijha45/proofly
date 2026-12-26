import type { SampleCaseStudy } from "./types";

/**
 * Clearly labeled sample previews for the marketing landing page and /examples/[slug].
 * Never used inside authenticated user dashboards or presented as real customer claims.
 */
export const SAMPLE_CASE_STUDIES: SampleCaseStudy[] = [
  {
    slug: "ledger-reconciliation-engine",
    title: "Automated Ledger Reconciliation & Observability Suite",
    authorName: "Sample Developer Profile",
    authorRole: "Staff Backend Engineer",
    category: "Backend & API",
    timeline: "Sample Preview · 8-week build",
    description:
      "Replaced error-prone overnight CSV reconciliation scripts with an idempotent double-entry pipeline and real-time discrepancy dashboard.",
    coverImage: "/images/example-ledger.jpg",
    techStack: ["TypeScript", "Next.js", "PostgreSQL", "Stripe API", "Redis", "Tailwind CSS"],
    problem:
      "Settlement batches across multiple payment processors arrived in mismatched formats and timezones. Finance operations spent hours every morning manually reconciling orphaned transactions, and engineering lacked endpoint-level visibility when webhook retries drifted.",
    solution:
      "Designed a deterministic reconciliation engine backed by PostgreSQL advisory locks and immutable ledger journal entries. Each incoming settlement webhook is normalized into a canonical event schema, matched via idempotency keys, and surfaced in a clean operational console.",
    implementationDetails:
      "Separated ingestion from matching using a durable queue so spikes in webhook delivery never slow down ledger writes. Built strict double-entry check constraints directly in SQL so unbalanced journals are rejected at the transaction boundary. The frontend streams live endpoint latency and batch status via typed server handlers.",
    outcomes: [
      "Deterministic idempotent matching across multiple payment providers",
      "Immutable audit trail for every resolved settlement discrepancy",
      "Single operational console replacing fragmented spreadsheet workflows",
    ],
    sampleQuote: {
      text: "This is an illustrative sample testimonial showing how approved client feedback appears alongside your published engineering case study.",
      author: "Sample Client Reviewer",
      role: "Head of Operations",
      company: "Example Fintech (Demo)",
    },
  },
  {
    slug: "schema-diff-pipeline",
    title: "Collaborative Database Schema Diff & Release Inspector",
    authorName: "Sample Developer Profile",
    authorRole: "Full-Stack Product Engineer",
    category: "Developer Tool",
    timeline: "Sample Preview · 6-week build",
    description:
      "A visual PostgreSQL migration review tool that highlights lock-risky DDL statements before code reaches production.",
    coverImage: "/images/example-sync.jpg",
    techStack: ["React", "TypeScript", "PostgreSQL", "Supabase", "Node.js", "AST Parsing"],
    problem:
      "Teams shipping frequent schema changes relied on skimming raw SQL pull requests. Subtle issues—like adding non-null columns without defaults or renaming heavily indexed keys—caused unexpected table locks during deploys.",
    solution:
      "Created a focused workspace that parses staging and production schema snapshots into a structured diff view, classifies every operation by lock risk, and integrates a step-by-step dry-run pipeline before approval.",
    implementationDetails:
      "Implemented an AST diff pipeline comparing table columns, constraints, enums, and index signatures. Visual annotations surface inline so reviewers can approve exact lines. Dry-run checks execute inside isolated transaction rollbacks against representative staging schemas.",
    outcomes: [
      "Side-by-side visual diff for tables, constraints, enums, and indexes",
      "Pre-merge dry-run validation pipeline with clear pass/fail states",
      "Structured review workflow tailored to zero-downtime migrations",
    ],
    sampleQuote: {
      text: "This illustrative quote demonstrates how Proofly pairs a clear engineering write-up with verified stakeholder feedback in one shareable link.",
      author: "Sample Technical Lead",
      role: "VP of Engineering",
      company: "Example DevTools (Demo)",
    },
  },
  {
    slug: "edge-checkout-orchestrator",
    title: "Headless Edge Checkout Orchestration Architecture",
    authorName: "Sample Developer Profile",
    authorRole: "Independent Solutions Architect",
    category: "E-commerce",
    timeline: "Sample Preview · 10-week build",
    description:
      "Modular checkout workflow engine coordinating tax calculation, promo evaluation, payment tokenization, and webhook dispatch across edge regions.",
    coverImage: "/images/example-commerce.jpg",
    techStack: ["Next.js", "TypeScript", "Edge Runtime", "PostgreSQL", "Webhooks", "OpenTelemetry"],
    problem:
      "A legacy monolithic checkout chained tax, coupon, payment, and inventory calls sequentially. Slow third-party responses inflated tail latency and made partial failures difficult to diagnose.",
    solution:
      "Architected a parallelized state-machine orchestrator at the edge. Independent checks execute concurrently with bounded timeouts while order finalization commits atomically to a durable ledger before emitting downstream events.",
    implementationDetails:
      "Modeled checkout stages explicitly using typed transitions and idempotent step keys. Added OpenTelemetry spans at every external handshake so bottlenecks appear immediately in the flow diagram view. Built graceful fallback paths for non-critical tax or analytics timeouts.",
    outcomes: [
      "Explicit parallel orchestration for tax, pricing, payment, and shipping",
      "Atomic order finalization with decoupled webhook event delivery",
      "Per-stage p50/p95/p99 latency breakdown for rapid troubleshooting",
    ],
    sampleQuote: {
      text: "Illustrative example feedback showing how prospective clients can evaluate real architectural thinking before starting a project with you.",
      author: "Sample Founder",
      role: "Co-founder & CTO",
      company: "Example Commerce (Demo)",
    },
  },
];

export function getSampleCaseStudy(slug: string): SampleCaseStudy | undefined {
  return SAMPLE_CASE_STUDIES.find((study) => study.slug === slug);
}
