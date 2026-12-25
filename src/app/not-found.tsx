import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import { StatusBadge } from "@/components/ui/StatePatterns";

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-void p-6 text-center text-ice">
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(ellipse 50% 45% at 50% 40%, rgba(145,76,255,0.22) 0%, rgba(0,213,255,0.08) 45%, rgba(8,8,16,0.98) 80%)",
        }}
        aria-hidden="true"
      />
      <div className="nexus-grid nexus-radial-mask pointer-events-none fixed inset-0 opacity-40" aria-hidden="true" />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-4 rounded-2xl border border-border-strong bg-space/92 p-8 backdrop-blur-md portal-glow">
        <VyboraWordmark size="md" showTagline />
        <StatusBadge tone="purple">404 · SIGNAL LOST</StatusBadge>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ice">
          Portal not found
        </h1>
        <p className="text-sm text-soft">
          The page or room you are looking for does not exist, has ended, or
          requires a different invite link.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 rounded-lg border border-purple/60 bg-purple px-4 py-2 text-xs font-medium text-ice hover:bg-[#a063ff]"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Discover spaces
          </Link>
        </div>
      </div>
    </div>
  );
}
