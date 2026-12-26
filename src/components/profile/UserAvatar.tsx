"use client";

import { useState } from "react";
import { isSafeAvatarUrl } from "@/features/profiles/avatar-policy";

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-20 w-20 text-2xl",
};

/**
 * Reusable Neon Nexus avatar that displays a catalog voxel SVG or uploaded
 * Supabase Storage image, safely falling back to the user's initial on error.
 */
export function UserAvatar({
  src,
  name,
  size = "sm",
  className = "",
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safe = Boolean(src && isSafeAvatarUrl(src) && failedSrc !== src);
  const initial = (name || "E").trim().slice(0, 1).toUpperCase() || "E";

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border-2 border-purple/60 bg-purple/25 font-display font-bold text-ice ${SIZE_CLASSES[size]} ${className}`}
    >
      {safe && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`${name || "User"} avatar`}
          className="h-full w-full object-cover"
          style={
            src.startsWith("/avatars/")
              ? { imageRendering: "pixelated" }
              : undefined
          }
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-hidden="true">{initial}</span>
      )}
    </div>
  );
}
