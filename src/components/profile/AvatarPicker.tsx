"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Grid2x2,
  ImagePlus,
  Loader2,
  Trash2,
} from "lucide-react";
import { AVATAR_CATALOG } from "@/config/avatars";
import {
  ALLOWED_AVATAR_MIME_TYPES,
  MAX_AVATAR_BYTES,
} from "@/features/profiles/avatar-policy";
import { uploadAvatarAction } from "@/features/profiles/actions";
import { UserAvatar } from "@/components/profile/UserAvatar";

const TARGET_SIZE = 512;

/**
 * Center-crop & compress PNG/JPEG/WebP images to a crisp 512x512 WebP/JPEG.
 * Automatically strips EXIF/GPS metadata and shrinks phone gallery photos.
 */
async function compressImageToSquare(file: File): Promise<File> {
  if (file.type === "image/gif") {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = TARGET_SIZE;
  canvas.height = TARGET_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }

  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, TARGET_SIZE, TARGET_SIZE);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(
      (out) => {
        if (out) resolve(out);
        else canvas.toBlob(resolve, "image/jpeg", 0.88);
      },
      "image/webp",
      0.86
    );
  });

  if (!blob) return file;
  const ext = blob.type === "image/jpeg" ? "jpg" : "webp";
  return new File([blob], `avatar.${ext}`, { type: blob.type });
}

interface AvatarPickerProps {
  initialUrl: string | null;
  displayName: string;
}

export function AvatarPicker({ initialUrl, displayName }: AvatarPickerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>(initialUrl ?? "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showCatalog, setShowCatalog] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const displayedSrc = previewUrl ?? (avatarUrl || null);

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;

    if (
      !ALLOWED_AVATAR_MIME_TYPES.includes(
        rawFile.type as (typeof ALLOWED_AVATAR_MIME_TYPES)[number]
      )
    ) {
      setFeedback({
        tone: "error",
        text: "Please pick a PNG, JPEG, WebP, or GIF image from your gallery.",
      });
      return;
    }

    if (rawFile.size > 10 * 1024 * 1024) {
      setFeedback({
        tone: "error",
        text: "Source image must be 10 MB or smaller.",
      });
      return;
    }

    if (rawFile.type === "image/gif" && rawFile.size > MAX_AVATAR_BYTES) {
      setFeedback({
        tone: "error",
        text: "Animated GIFs must be 2 MB or smaller.",
      });
      return;
    }

    setUploading(true);
    setFeedback(null);

    let localPreview: string | null = null;
    try {
      const processed = await compressImageToSquare(rawFile);
      if (processed.size > MAX_AVATAR_BYTES) {
        setFeedback({
          tone: "error",
          text: "Compressed image is still over 2 MB. Try a smaller picture.",
        });
        return;
      }

      localPreview = URL.createObjectURL(processed);
      setPreviewUrl(localPreview);

      const fd = new FormData();
      fd.set("file", processed);
      const res = await uploadAvatarAction(fd);

      if (!res.ok || !res.avatarUrl) {
        setPreviewUrl(null);
        setFeedback({
          tone: "error",
          text: res.error ?? "Could not upload profile picture.",
        });
        return;
      }

      setAvatarUrl(res.avatarUrl);
      setPreviewUrl(null);
      setFeedback({
        tone: "success",
        text: "Profile picture uploaded and saved!",
      });
    } catch {
      setPreviewUrl(null);
      setFeedback({
        tone: "error",
        text: "Could not read that image. Try another photo from your gallery.",
      });
    } finally {
      if (localPreview) URL.revokeObjectURL(localPreview);
      setUploading(false);
    }
  };

  const handleSelectCatalog = (src: string, label: string) => {
    setPreviewUrl(null);
    setAvatarUrl(src);
    setFeedback({
      tone: "info",
      text: `Selected "${label}". Click Save profile below to apply it.`,
    });
  };

  const handleRemove = () => {
    setPreviewUrl(null);
    setAvatarUrl("");
    setFeedback({
      tone: "info",
      text: "Avatar cleared. Click Save profile below to apply.",
    });
  };

  return (
    <div className="space-y-4 rounded-xl border border-border-subtle bg-void/60 p-4 sm:p-5">
      {/* Hidden field persisted with the Save profile form */}
      <input type="hidden" name="avatarUrl" value={avatarUrl} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <UserAvatar
            src={displayedSrc}
            name={displayName}
            size="xl"
            className="border-cyan/60 shadow-[4px_4px_0_0_rgba(0,213,255,0.2)]"
          />
          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan">
              Profile Picture &amp; Avatar
            </p>
            <p className="mt-1 text-xs text-soft">
              Upload from your device gallery (PNG, JPEG, WebP, GIF · auto-cropped to 512×512) or pick an original Neon Nexus avatar.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => void handleGalleryFile(e)}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 border-2 border-cyan/70 bg-cyan/15 px-3.5 py-2 text-xs font-semibold text-cyan transition-colors hover:bg-cyan/25 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {uploading ? "Uploading…" : "Upload from gallery"}
          </button>

          <button
            type="button"
            onClick={() => setShowCatalog((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-border-strong bg-space px-3 py-2 text-xs text-ice transition-colors hover:border-purple/70"
          >
            <Grid2x2 className="h-3.5 w-3.5 text-purple" aria-hidden="true" />
            {showCatalog ? "Hide catalog" : "Avatar catalog"}
          </button>

          {avatarUrl ? (
            <button
              type="button"
              onClick={handleRemove}
              title="Remove avatar"
              aria-label="Remove avatar"
              className="inline-flex items-center gap-1 border border-border-subtle bg-void px-2.5 py-2 text-xs text-soft transition-colors hover:border-danger/60 hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          ) : null}
        </div>
      </div>

      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
            feedback.tone === "error"
              ? "border-danger/45 bg-danger/10 text-ice"
              : feedback.tone === "success"
                ? "border-success/45 bg-success/10 text-ice"
                : "border-cyan/40 bg-cyan/10 text-ice"
          }`}
        >
          {feedback.tone === "error" ? (
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                feedback.tone === "success" ? "text-success" : "text-cyan"
              }`}
              aria-hidden="true"
            />
          )}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {showCatalog ? (
        <div className="space-y-2.5 border-t border-border-subtle pt-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-soft">
            Neon Nexus Voxel Avatar Catalog ({AVATAR_CATALOG.length})
          </p>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6">
            {AVATAR_CATALOG.map((item) => {
              const selected = avatarUrl === item.src;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCatalog(item.src, item.label)}
                  aria-pressed={selected}
                  className={`group relative flex flex-col items-center gap-1.5 border-2 p-2 transition-all duration-150 hover:-translate-y-0.5 ${
                    selected
                      ? "border-cyan bg-cyan/12 shadow-[0_0_16px_-4px_rgba(0,213,255,0.6)]"
                      : "border-border-subtle bg-space/80 hover:border-ice/40"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.label}
                    className="h-12 w-12"
                    style={{ imageRendering: "pixelated" }}
                  />
                  <span className="truncate w-full text-center font-mono text-[10px] text-soft group-hover:text-ice">
                    {item.label}
                  </span>
                  {selected ? (
                    <span
                      aria-hidden="true"
                      className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center bg-cyan text-void"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
