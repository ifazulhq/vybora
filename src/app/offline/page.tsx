"use client";

import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { StatusBadge } from "@/components/ui/StatePatterns";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-void p-6 text-center text-ice">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-border-strong bg-space p-8">
        <VyboraWordmark size="md" showTagline />
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-warning/40 bg-warning/10 text-warning">
          <WifiOff className="h-5 w-5" aria-hidden="true" />
        </div>
        <StatusBadge tone="warning">Offline</StatusBadge>
        <h1 className="font-display text-2xl font-bold text-ice">
          Connection paused
        </h1>
        <p className="text-sm text-soft">
          VYBORA requires an internet connection for synchronized watch rooms,
          chat, and live media. Check your network and try again.
        </p>
        <div className="mt-2 flex gap-2.5">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple/60 bg-purple px-4 py-2 text-xs font-medium text-ice hover:bg-[#a063ff]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
          <Link
            href="/"
            className="rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
