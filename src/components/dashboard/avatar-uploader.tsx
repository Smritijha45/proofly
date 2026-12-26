"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { getInitials } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp)$/i;
const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/x-png",
  "image/webp",
]);

function isSupportedImageFile(file: File): boolean {
  // Accept if MIME matches OR extension matches (handles Windows/browser MIME quirks)
  if (file.type && ALLOWED_MIMES.has(file.type.toLowerCase())) return true;
  return ALLOWED_EXT_REGEX.test(file.name);
}

export function AvatarUploader({
  displayName,
  value,
  onChange,
}: {
  displayName: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleFileSelect(file: File) {
    if (!isSupportedImageFile(file)) {
      toast.error("Please choose a JPG, JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size === 0) {
      toast.error("The selected file is empty.");
      return;
    }

    if (file.size > MAX_BYTES) {
      toast.error("Profile picture must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    setProgress(15);

    const progressTimer = setInterval(() => {
      setProgress((prev) => (prev < 82 ? prev + 11 : prev));
    }, 180);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });

      const json = (await res.json()) as {
        avatar_url?: string;
        error?: string;
      };

      clearInterval(progressTimer);

      if (!res.ok || !json.avatar_url) {
        toast.error(json.error || "Could not upload profile picture.");
        return;
      }

      setProgress(100);
      onChange(json.avatar_url);
      toast.success("Profile picture updated and saved.");
      router.refresh();
    } catch {
      clearInterval(progressTimer);
      toast.error("Network error while uploading profile picture.");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 220);
    }
  }

  async function handleDelete() {
    if (!value) return;
    setDeleting(true);
    try {
      const res = await fetch("/api/profile/avatar", {
        method: "DELETE",
      });

      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };

      if (!res.ok) {
        toast.error(json.error || "Could not delete profile picture.");
        return;
      }

      onChange(null);
      toast.success("Profile picture deleted.");
      router.refresh();
    } catch {
      toast.error("Network error while deleting profile picture.");
    } finally {
      setDeleting(false);
    }
  }

  const busy = uploading || deleting;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFileSelect(file);
          e.target.value = "";
        }}
      />

      {/* Circular preview */}
      <button
        type="button"
        onClick={() => !busy && inputRef.current?.click()}
        disabled={busy}
        className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-white/[0.12] bg-[#1B1F27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C9CFF]/50 cursor-pointer disabled:cursor-not-allowed"
        aria-label="Update profile picture"
      >
        {value ? (
          <Image
            src={value}
            alt={displayName || "Profile picture"}
            fill
            sizes="80px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-[#A9B9FF]">
            {getInitials(displayName)}
          </span>
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-white" />
          ) : (
            <Camera className="h-5 w-5 text-white" />
          )}
        </span>
      </button>

      {/* Explicit actions */}
      <div className="space-y-2.5 flex-1">
        <div>
          <p className="text-sm font-medium text-[#F5F6F8]">Profile picture</p>
          <p className="mt-0.5 text-xs text-[#666D79]">
            JPG, JPEG, PNG, or WebP up to 5 MB. Saved to Cloudinary and synced with Supabase automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Camera className="h-3.5 w-3.5" />
            )}
            {uploading ? `Uploading... ${progress}%` : "Update profile picture"}
          </Button>

          {value && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={busy}
              onClick={() => void handleDelete()}
            >
              {deleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              {deleting ? "Deleting..." : "Delete photo"}
            </Button>
          )}
        </div>

        {uploading && (
          <div className="h-1 max-w-xs overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full bg-[#7C9CFF] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
