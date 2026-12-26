import Link from "next/link";
import { Terminal, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProoflyLogo } from "@/components/shared/logo";

export function SetupRequired({ title = "Connect Supabase to activate Proofly" }: { title?: string }) {
  return (
    <div className="min-h-screen bg-[#08090B] flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl rounded-2xl border border-white/[0.1] bg-[#15181E] p-8 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between mb-6">
          <ProoflyLogo size="sm" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-medium text-amber-200">
            <Terminal className="h-3 w-3" />
            Setup required
          </span>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#F5F6F8]">
          {title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#9298A5]">
          Proofly does not fabricate backend credentials or fake user sessions. Add your Supabase environment variables and run the included SQL migration to enable authentication, database storage, and testimonial links.
        </p>

        <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0B0D11] p-4 font-mono text-xs text-[#C4C9D4] space-y-1.5 overflow-x-auto">
          <div className="text-[#666D79]"># .env.local</div>
          <div>NEXT_PUBLIC_APP_URL=http://localhost:3000</div>
          <div>NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co</div>
          <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key</div>
          <div>SUPABASE_SERVICE_ROLE_KEY=your-service-role-key</div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#7C9CFF]/20 bg-[#7C9CFF]/[0.06] p-3.5 text-xs text-[#C4C9D4]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#7C9CFF] mt-0.5" />
          <span>
            After adding keys, run{" "}
            <code className="font-mono text-[#A9B9FF]">
              supabase/migrations/0001_initial_schema.sql
            </code>{" "}
            in your Supabase SQL Editor and restart the server. Full steps are in{" "}
            <code className="font-mono text-[#A9B9FF]">SETUP.md</code>.
          </span>
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          <Button asChild variant="default">
            <Link href="/">
              Back to landing page
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/examples/ledger-reconciliation-engine">
              Explore sample case study
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
