import Link from "next/link";
import { NAV_LINKS, PHASE_ROADMAP_BADGES } from "@/config/brand";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border-subtle bg-space/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <VyboraWordmark size="md" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-soft">
              Enter your world. A social entertainment platform built around
              watch parties, communities, voice lounges, and adaptive screen
              sharing.
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-soft/80">
              YouTube playback uses the official IFrame Player API on each
              client. VYBORA never downloads, proxies, or re-streams third-party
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
                <Link href="/login" className="transition-colors hover:text-cyan">
                  Sign in (Phase 1 shell)
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition-colors hover:text-cyan">
                  Create account (Phase 1 shell)
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-mono text-xs uppercase tracking-widest text-ice">
              Build Roadmap
            </h2>
            <ul className="mt-4 space-y-2 text-xs font-mono">
              {PHASE_ROADMAP_BADGES.map((item) => (
                <li
                  key={item.phase}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-void/60 px-3 py-2"
                >
                  <span className="text-ice">
                    <span className="text-cyan mr-2">{item.phase}</span>
                    {item.label}
                  </span>
                  <span
                    className={
                      item.status === "active"
                        ? "text-success"
                        : "text-soft/75"
                    }
                  >
                    {item.status === "active" ? "NOW" : "NEXT"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-soft sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} VYBORA — Original Neon Nexus identity.</p>
          <p className="font-mono">
            Phase 1 UI build · Live backend arrives in Phase 2
          </p>
        </div>
      </div>
    </footer>
  );
}
