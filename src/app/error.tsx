"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ErrorState } from "@/components/ui/StatePatterns";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log minimal diagnostic metadata without sensitive payloads
    console.error("VYBORA route error", { digest: error.digest });
  }, [error.digest]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-void p-6 text-ice">
      <div className="w-full max-w-md space-y-5">
        <div className="flex justify-center">
          <VyboraWordmark size="md" showTagline />
        </div>
        <ErrorState
          title="Something interrupted this space"
          description="An unexpected error occurred while loading this view. Try reloading the section."
          onRetry={reset}
        />
        <div className="flex justify-center">
          <Link
            href="/"
            className="font-mono text-xs text-cyan hover:underline"
          >
            Return to Neon Nexus
          </Link>
        </div>
      </div>
    </div>
  );
}
