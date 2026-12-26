import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProoflyLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#07080A] flex flex-col items-center justify-center px-6 text-center">
      <ProoflyLogo href="/" size="sm" />
      <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-[#9BB0D3]">
        404
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#ECEEF2]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#8E95A2]">
        The profile, case study, or link you requested does not exist or has not been published yet.
      </p>
      <div className="mt-8">
        <Button asChild variant="secondary">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Return home
          </Link>
        </Button>
      </div>
    </div>
  );
}
