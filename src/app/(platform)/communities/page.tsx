import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { joinCommunityAction } from "@/features/communities/actions";
import { CreateCommunityForm } from "@/components/communities/CommunityForms";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Communities",
  description: "Create, join, and manage VYBORA communities and channels.",
};

export default async function CommunitiesPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: memberships }, { data: publicCommunities }] = await Promise.all([
    supabase
      .from("community_memberships")
      .select("community_id, role")
      .eq("user_id", user.id),
    supabase
      .from("communities")
      .select("*")
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const joinedIds = (memberships ?? []).map((m) => m.community_id);
  const roleMap = Object.fromEntries(
    (memberships ?? []).map((m) => [m.community_id, m.role])
  );

  let joinedCommunities: NonNullable<typeof publicCommunities> = [];
  if (joinedIds.length > 0) {
    const { data } = await supabase
      .from("communities")
      .select("*")
      .in("id", joinedIds)
      .order("name");
    joinedCommunities = data ?? [];
  }

  const discoverable = (publicCommunities ?? []).filter(
    (c) => !joinedIds.includes(c.id)
  );

  return (
    <div className="space-y-8">
      <div>
        <StatusBadge tone="purple">Communities</StatusBadge>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
          Your Communities
        </h1>
        <p className="mt-1.5 text-sm text-soft">
          Structured spaces with text, voice, and watch channels backed by roles.
        </p>
      </div>

      <CreateCommunityForm />

      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
          Joined ({joinedCommunities.length})
        </h2>
        {joinedCommunities.length === 0 ? (
          <EmptyState
            title="You haven't joined a community yet"
            description="Create your own above or join a public community below."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {joinedCommunities.map((comm) => (
              <Link
                key={comm.id}
                href={`/communities/${comm.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-space p-5 transition-colors hover:border-purple/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-soft">
                      {comm.visibility === "public" ? (
                        <Globe className="h-3.5 w-3.5 text-cyan" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-purple" />
                      )}
                      {comm.visibility}
                    </span>
                    <StatusBadge tone="cyan">{roleMap[comm.id] ?? "member"}</StatusBadge>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-semibold text-ice group-hover:text-cyan transition-colors">
                    {comm.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-soft line-clamp-2">
                    {comm.description || "No description provided."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between font-mono text-xs text-soft">
                  <span>/{comm.slug}</span>
                  <ArrowRight className="h-4 w-4 text-cyan" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {discoverable.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-widest text-soft">
            Public Communities
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {discoverable.map((comm) => (
              <div
                key={comm.id}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-space/70 p-5"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-ice">
                    {comm.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-soft line-clamp-2">
                    {comm.description || "Public VYBORA community."}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="font-mono text-xs text-soft">/{comm.slug}</span>
                  <form action={joinCommunityAction}>
                    <input type="hidden" name="communityId" value={comm.id} />
                    <input type="hidden" name="slug" value={comm.slug} />
                    <button
                      type="submit"
                      className="rounded-lg border border-cyan/45 bg-cyan/15 px-3.5 py-1.5 text-xs font-medium text-cyan hover:bg-cyan/25"
                    >
                      Join
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
