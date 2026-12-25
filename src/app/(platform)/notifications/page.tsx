import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/features/moderation/actions";
import { EmptyState, StatusBadge } from "@/components/ui/StatePatterns";

export const metadata: Metadata = {
  title: "Notifications",
  description: "In-app notification centre for VYBORA.",
};

export default async function NotificationsPage() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const list = notifications ?? [];
  const unreadCount = list.filter((n) => !n.read_at).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <StatusBadge tone="purple">Notifications</StatusBadge>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ice">
            Activity &amp; Alerts
          </h1>
          <p className="mt-1.5 text-sm text-soft">
            Friend requests, messages, and system updates.
          </p>
        </div>

        {unreadCount > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-obsidian px-3.5 py-2 text-xs font-medium text-ice hover:bg-surface-elevated"
            >
              <CheckCheck className="h-3.5 w-3.5 text-cyan" />
              Mark all read ({unreadCount})
            </button>
          </form>
        ) : null}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="You're all caught up"
          description="Friend requests, direct messages, and community alerts will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((item) => {
            const isUnread = !item.read_at;
            return (
              <div
                key={item.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isUnread
                    ? "border-cyan/35 bg-space"
                    : "border-border-subtle bg-space/50"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                      isUnread
                        ? "border-cyan/40 bg-cyan/15 text-cyan"
                        : "border-border-subtle bg-obsidian text-soft"
                    }`}
                  >
                    <Bell className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ice">
                      {item.title}
                    </p>
                    {item.body ? (
                      <p className="mt-0.5 text-xs text-soft">{item.body}</p>
                    ) : null}
                    <p className="mt-1 font-mono text-[10px] text-soft/75">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="rounded-lg border border-border-strong bg-obsidian px-3 py-1.5 text-xs text-cyan hover:bg-surface-elevated"
                    >
                      Open
                    </Link>
                  ) : null}
                  {isUnread ? (
                    <form action={markNotificationReadAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-border-subtle bg-void px-3 py-1.5 text-xs text-soft hover:text-ice"
                      >
                        Mark read
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
