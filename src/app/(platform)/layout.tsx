import Link from "next/link";
import { redirect } from "next/navigation";
import { Info } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PlatformShell } from "@/components/dashboard/PlatformShell";
import { VyboraWordmark } from "@/components/brand/VyboraLogo";
import type { ProfileStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  if (!supabase) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-void p-6 text-ice">
        <div className="max-w-md rounded-2xl border border-warning/35 bg-space p-7">
          <VyboraWordmark size="md" showTagline />
          <div className="mt-5 flex items-start gap-2.5 text-sm leading-relaxed text-soft">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <div>
              <p className="font-semibold text-ice">
                Supabase environment variables required
              </p>
              <p className="mt-1.5">
                Add <code className="font-mono text-cyan">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                and{" "}
                <code className="font-mono text-cyan">
                  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
                </code>{" "}
                (or legacy{" "}
                <code className="font-mono text-soft">
                  NEXT_PUBLIC_SUPABASE_ANON_KEY
                </code>
                ){" "}
                to your local <code className="font-mono">.env.local</code> file,
                run the SQL migrations in{" "}
                <code className="font-mono">supabase/migrations/</code>, and restart the server.
              </p>
            </div>
          </div>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-lg border border-border-strong bg-obsidian px-4 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
          >
            Back to Neon Nexus
          </Link>
        </div>
      </div>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const [{ data: profile }, { count: unreadNotifications }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, username, status, avatar_url")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
  ]);

  const displayName =
    profile?.display_name ||
    String(user.user_metadata?.display_name ?? user.email?.split("@")[0] ?? "Explorer");
  const username = profile?.username ?? null;
  const status: ProfileStatus = profile?.status ?? "online";
  const avatarUrl = profile?.avatar_url ?? null;

  return (
    <PlatformShell
      displayName={displayName}
      username={username}
      email={user.email ?? ""}
      status={status}
      avatarUrl={avatarUrl}
      unreadNotifications={unreadNotifications ?? 0}
    >
      {children}
    </PlatformShell>
  );
}
