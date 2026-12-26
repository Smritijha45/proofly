"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function SingleImageUploader({
  bucket,
  userId,
  folder,
  value,
  onChange,
  label = "Upload image",
  hint = "PNG, JPG, or WebP up to 5 MB",
  maxSizeMb = 5,
  aspectClass = "aspect-[16/9]",
  circular = false,
}: {
  bucket: "avatars" | "project-media";
  userId: string;
  folder: string;
  value: string | null | undefined;
  onChange: (url: string | null) => void;
  label?: string;
  hint?: string;
  maxSizeMb?: number;
  aspectClass?: string;
  circular?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleFile(file: File) {
    if (!ALLOWED_TYPES.has(file.type)) {
      toast.error("Unsupported file format. Use PNG, JPG, or WebP.");
      return;
    }
    if (bucket === "project-media" && file.type === "image/gif") {
      toast.error("Project media supports PNG, JPG, or WebP images.");
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File exceeds the ${maxSizeMb} MB limit.`);
      return;
    }

    setUploading(true);
    setProgress(12);

    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const filePath = `${userId}/${folder}-${Date.now()}.${ext}`;

      const progressTimer = setInterval(() => {
        setProgress((prev) => (prev < 84 ? prev + 12 : prev));
      }, 140);

      const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
        cacheControl: "3600",
        upsert: true,
      });

      clearInterval(progressTimer);

      if (error) {
        toast.error(error.message);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(bucket).getPublicUrl(filePath);

      setProgress(100);
      onChange(publicUrl);
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 250);
    }
  }

  return (
    <div className="space-y-2.5">
      <input
        ref={inputRef}
        type="file"
        accept={bucket === "avatars" ? "image/png,image/jpeg,image/webp,image/gif" : "image/png,image/jpeg,image/webp"}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      {value ? (
        <div
          className={cn(
            "group relative overflow-hidden border border-white/[0.1] bg-[#0B0D11]",
            circular ? "h-24 w-24 rounded-full" : cn("w-full rounded-xl", aspectClass)
          )}
        >
          <Image
            src={value}
            alt="Uploaded preview"
            fill
            sizes={circular ? "96px" : "(max-width: 768px) 100vw, 640px"}
            className="object-cover"
            unoptimized
          />
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/55 opacity-0 transition-opacity group-hover:opacity-100">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#15181E] text-[#F5F6F8] hover:bg-[#1B1F27] cursor-pointer"
              aria-label="Replace image"
            >
              <UploadCloud className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/20 text-rose-200 hover:bg-rose-500/35 cursor-pointer"
              aria-label="Remove image"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "flex flex-col items-center justify-center gap-2 border border-dashed border-white/[0.14] bg-[#101216] text-center transition-colors hover:border-[#7C9CFF]/45 hover:bg-[#15181E] cursor-pointer disabled:cursor-not-allowed",
            circular
              ? "h-24 w-24 rounded-full"
              : "w-full rounded-xl px-4 py-8"
          )}
        >
          {uploading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#7C9CFF]" />
          ) : (
            <ImagePlus className="h-5 w-5 text-[#9298A5]" />
          )}
          {!circular && (
            <>
              <span className="text-xs font-medium text-[#E4E7EE]">
                {uploading ? `Uploading... ${progress}%` : label}
              </span>
              <span className="text-[11px] text-[#666D79]">{hint}</span>
            </>
          )}
        </button>
      )}

      {uploading && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full bg-[#7C9CFF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export function MultiScreenshotUploader({
  userId,
  value,
  onChange,
  maxItems = 8,
}: {
  userId: string;
  value: string[];
  onChange: (urls: string[]) => void;
  maxItems?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleFiles(files: FileList) {
    const remaining = maxItems - value.length;
    if (remaining <= 0) {
      toast.error(`Maximum of ${maxItems} screenshots reached.`);
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    const valid = selected.filter((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error(`Skipped ${file.name}: use PNG, JPG, or WebP.`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`Skipped ${file.name}: exceeds 10 MB.`);
        return false;
      }
      return true;
    });

    if (valid.length === 0) return;

    setUploading(true);
    setProgress(5);
    const uploaded: string[] = [];

    try {
      const supabase = createClient();
      for (let i = 0; i < valid.length; i++) {
        const file = valid[i];
        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
        const path = `${userId}/screenshot-${Date.now()}-${i}.${ext}`;
        const { error } = await supabase.storage
          .from("project-media")
          .upload(path, file, { cacheControl: "3600", upsert: false });

        if (error) {
          toast.error(`Could not upload ${file.name}: ${error.message}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("project-media").getPublicUrl(path);
        uploaded.push(publicUrl);
        setProgress(Math.round(((i + 1) / valid.length) * 100));
      }

      if (uploaded.length > 0) {
        onChange([...value, ...uploaded]);
        toast.success(
          `Uploaded ${uploaded.length} screenshot${uploaded.length === 1 ? "" : "s"}.`
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setTimeout(() => {
        setUploading(false);
        setProgress(0);
      }, 250);
    }
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {value.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {value.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-white/[0.1] bg-[#0B0D11]"
            >
              <Image
                src={url}
                alt={`Project screenshot ${idx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 320px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== idx))}
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-black/70 text-rose-200 opacity-0 transition-opacity hover:bg-rose-500/80 hover:text-white group-hover:opacity-100 cursor-pointer"
                aria-label={`Remove screenshot ${idx + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {value.length < maxItems && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed border-white/[0.14] bg-[#101216] px-4 py-5 text-xs font-medium text-[#C4C9D4] transition-colors hover:border-[#7C9CFF]/45 hover:bg-[#15181E] cursor-pointer disabled:cursor-not-allowed"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#7C9CFF]" />
              Uploading screenshots... {progress}%
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4 text-[#9298A5]" />
              Add screenshots ({value.length}/{maxItems})
            </>
          )}
        </button>
      )}

      {uploading && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div
            className="h-full bg-[#7C9CFF] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
