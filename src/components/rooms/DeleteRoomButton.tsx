"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Trash2 } from "lucide-react";
import { deleteWatchRoomAction } from "@/features/watch-rooms/actions";

interface DeleteRoomButtonProps {
  roomId: string;
  roomTitle: string;
  /** Optional redirect destination after deletion (used inside /rooms/[id]). */
  redirectTo?: string;
  /** "inline" fits card action bars; "header" matches room header buttons. */
  variant?: "inline" | "header";
}

export function DeleteRoomButton({
  roomId,
  roomTitle,
  redirectTo,
  variant = "inline",
}: DeleteRoomButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setPending(true);
    setError(null);
    const res = await deleteWatchRoomAction(roomId);
    if (!res.ok) {
      setError(res.error ?? "Could not delete watch room.");
      setPending(false);
      return;
    }

    setConfirming(false);
    setPending(false);
    if (redirectTo) {
      router.push(redirectTo);
    }
    router.refresh();
  };

  if (confirming) {
    return (
      <div className="flex flex-col items-end gap-1.5">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            disabled={pending}
            onClick={() => void handleConfirm()}
            aria-label={`Confirm delete ${roomTitle}`}
            className="inline-flex items-center gap-1 rounded-lg border border-danger/70 bg-danger/25 px-2.5 py-1 text-[11px] font-semibold text-ice transition-colors hover:bg-danger/40 disabled:opacity-50"
          >
            {pending ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3 w-3" aria-hidden="true" />
            )}
            {pending ? "Deleting…" : "Confirm"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setConfirming(false);
              setError(null);
            }}
            className="rounded-lg border border-border-subtle bg-void px-2.5 py-1 text-[11px] text-soft hover:text-ice disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
        {error ? (
          <p
            role="alert"
            className="inline-flex max-w-[260px] items-start gap-1 text-right text-[10px] leading-snug text-danger"
          >
            <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        setError(null);
        setConfirming(true);
      }}
      title={`Delete "${roomTitle}"`}
      aria-label={`Delete watch room ${roomTitle}`}
      className={
        variant === "header"
          ? "inline-flex items-center gap-1.5 rounded-lg border border-danger/45 bg-danger/10 px-3 py-1.5 text-xs font-medium text-danger transition-colors hover:bg-danger/25"
          : "inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-void/70 px-2.5 py-1 text-[11px] text-soft transition-colors hover:border-danger/60 hover:bg-danger/15 hover:text-danger"
      }
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{variant === "header" ? "Delete room" : "Delete"}</span>
    </button>
  );
}
