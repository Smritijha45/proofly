import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isCloudinaryConfigured, isSupabaseConfigured } from "@/lib/env";
import {
  deleteAvatarFromCloudinary,
  detectImageMime,
  extractCloudinaryPublicId,
  uploadAvatarToCloudinary,
} from "@/lib/cloudinary";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

function isMissingAvatarPublicIdColumn(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    Boolean(error.message?.includes("avatar_public_id"))
  );
}

async function persistAvatarColumns(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  avatarUrl: string | null,
  avatarPublicId: string | null
) {
  // First try persisting both avatar_url and avatar_public_id.
  // If migration 0002 hasn't been applied yet, fall back cleanly to avatar_url only.
  const firstAttempt = await supabase
    .from("profiles")
    .update({
      avatar_url: avatarUrl,
      avatar_public_id: avatarPublicId,
    })
    .eq("id", userId)
    .select("id")
    .maybeSingle();

  if (!firstAttempt.error) {
    if (!firstAttempt.data) {
      // Ensure profile row exists if user signed up before trigger ran
      const upsertRes = await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            avatar_url: avatarUrl,
            avatar_public_id: avatarPublicId,
          },
          { onConflict: "id" }
        );
      return upsertRes.error;
    }
    return null;
  }

  if (isMissingAvatarPublicIdColumn(firstAttempt.error)) {
    const fallback = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          avatar_url: avatarUrl,
        },
        { onConflict: "id" }
      );
    return fallback.error;
  }

  return firstAttempt.error;
}

async function getExistingAvatarRef(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string
): Promise<{ avatarUrl: string | null; publicId: string | null }> {
  const first = await supabase
    .from("profiles")
    .select("avatar_url, avatar_public_id")
    .eq("id", userId)
    .maybeSingle();

  if (!first.error && first.data) {
    return {
      avatarUrl: first.data.avatar_url ?? null,
      publicId:
        first.data.avatar_public_id ?? extractCloudinaryPublicId(first.data.avatar_url),
    };
  }

  if (isMissingAvatarPublicIdColumn(first.error)) {
    const fallback = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", userId)
      .maybeSingle();
    const url = fallback.data?.avatar_url ?? null;
    return {
      avatarUrl: url,
      publicId: extractCloudinaryPublicId(url),
    };
  }

  return { avatarUrl: null, publicId: null };
}

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local and restart the dev server.",
      },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select a JPG, PNG, or WebP image file." },
      { status: 400 }
    );
  }

  if (file.size === 0) {
    return NextResponse.json({ error: "The selected file is empty." }, { status: 400 });
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return NextResponse.json(
      { error: "Profile picture must be 5 MB or smaller." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Verify real image magic bytes (fixes Windows/browser MIME quirks while preventing spoofed files)
  const detected = detectImageMime(buffer);
  if (!detected) {
    return NextResponse.json(
      { error: "Only valid JPG, PNG, or WebP images are supported." },
      { status: 400 }
    );
  }

  const previous = await getExistingAvatarRef(supabase, user.id);

  let uploaded;
  try {
    uploaded = await uploadAvatarToCloudinary({
      buffer,
      mime: detected.mime,
      userId: user.id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to upload image to Cloudinary.",
      },
      { status: 502 }
    );
  }

  const dbError = await persistAvatarColumns(
    supabase,
    user.id,
    uploaded.secureUrl,
    uploaded.publicId
  );

  if (dbError) {
    // Roll back Cloudinary upload so we don't leave orphaned files
    await deleteAvatarFromCloudinary({
      publicId: uploaded.publicId,
      userId: user.id,
    }).catch(() => {});

    return NextResponse.json(
      { error: dbError.message || "Could not save profile picture URL in Supabase." },
      { status: 500 }
    );
  }

  // Clean up previous Cloudinary image if replacing an existing avatar
  if (previous.publicId && previous.publicId !== uploaded.publicId) {
    await deleteAvatarFromCloudinary({
      publicId: previous.publicId,
      userId: user.id,
    }).catch(() => {});
  }

  return NextResponse.json({
    avatar_url: uploaded.secureUrl,
    avatar_public_id: uploaded.publicId,
  });
}

export async function DELETE() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const previous = await getExistingAvatarRef(supabase, user.id);

  // Remove the URL (and public_id) from Supabase first so the DB is always consistent
  const dbError = await persistAvatarColumns(supabase, user.id, null, null);
  if (dbError) {
    return NextResponse.json(
      { error: dbError.message || "Could not delete profile picture from Supabase." },
      { status: 500 }
    );
  }

  // Best-effort delete from Cloudinary (when configured and owned by this user)
  let cloudinaryDeleted = false;
  if (previous.publicId && isCloudinaryConfigured()) {
    try {
      cloudinaryDeleted = await deleteAvatarFromCloudinary({
        publicId: previous.publicId,
        userId: user.id,
      });
    } catch {
      cloudinaryDeleted = false;
    }
  }

  return NextResponse.json({
    success: true,
    cloudinary_deleted: cloudinaryDeleted,
  });
}
