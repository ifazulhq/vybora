import Link from "next/link";
import { NAV_LINKS, NEXUS_CAPABILITIES } from "@/config/brand";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";

const ACCENT_DOT: Record<string, string> = {
  purple: "bg-purple",
  gold: "bg-gold",
  cyan: "bg-cyan",
  pink: "bg-pink",
  mint: "bg-mint",
};

export function MarketingFooter() {
  return (
    <footer className="border-t border-border-subtle bg-space/75 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/?entered=true#statement" className="inline-block">
              <VyboraWordmark size="md" showTagline />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-soft">
              Enter your world. A social entertainment platform built around
              watch parties, communities, voice lounges, and adaptive screen
              sharing.
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-soft/80">
              YouTube, Vimeo, and Twitch playback uses official client-side
              embeds. VYBORA never downloads, proxies, or re-streams third-party
              video.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-mono text-xs uppercase tracking-widest text-ice">
              Explore
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-soft">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-cyan">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-cyan">
                  Go to Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-cyan">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition-colors hover:text-cyan">
                  Create account
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-widest text-ice">
              Live in Neon Nexus
            </h2>
            <ul className="mt-4 space-y-2 text-xs font-mono">
              {NEXUS_CAPABILITIES.map((item) => (
                <li
                  key={item.code}
                  className="flex items-center justify-between gap-3 border border-border-subtle bg-void/70 px-3 py-2 transition-colors hover:border-border-strong"
                >
                  <span className="flex items-center gap-2 text-ice">
                    <span
                      className={`h-2 w-2 animate-pixel-shimmer ${ACCENT_DOT[item.accent] ?? "bg-cyan"}`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-soft">{item.code}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-soft sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} VYBORA — Original Neon Nexus identity.</p>
          <p className="font-mono text-cyan">
            Enter your world. Watch, play, chat together.
          </p>
        </div>
      </div>
    </footer>
  );
}
