import "server-only";
import crypto from "crypto";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
}

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${toSign}${apiSecret}`, "utf8")
    .digest("hex");
}

/**
 * Validates real image file headers (magic bytes) rather than trusting browser MIME strings alone.
 * Supports JPG/JPEG, PNG, and WebP.
 */
export function detectImageMime(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: "image/png", ext: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }

  return null;
}

export function extractCloudinaryPublicId(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;

    // Expected format: /<cloud>/image/upload/[optional transforms/][v12345/]<public_id>.<ext>
    const uploadMarker = "/image/upload/";
    const idx = parsed.pathname.indexOf(uploadMarker);
    if (idx === -1) return null;

    const afterUpload = parsed.pathname.slice(idx + uploadMarker.length);
    const segments = afterUpload.split("/").filter(Boolean);

    // Strip leading version segment (e.g. v1735200000) or transformation segments before `proofly/`
    const prooflyIdx = segments.indexOf("proofly");
    const relevantSegments = prooflyIdx !== -1 ? segments.slice(prooflyIdx) : segments.filter((s) => !/^v\d+$/.test(s));
    if (relevantSegments.length === 0) return null;

    const joined = relevantSegments.join("/");
    // Remove final file extension
    return joined.replace(/\.[a-zA-Z0-9]+$/, "");
  } catch {
    return null;
  }
}

export async function uploadAvatarToCloudinary({
  buffer,
  mime,
  userId,
}: {
  buffer: Buffer;
  mime: string;
  userId: string;
}): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `proofly/avatars/${userId}`;
  const publicId = `avatar-${Date.now()}`;

  const signature = signCloudinaryParams(
    {
      folder,
      public_id: publicId,
      timestamp,
    },
    apiSecret
  );

  const dataUri = `data:${mime};base64,${buffer.toString("base64")}`;

  const formData = new FormData();
  formData.append("file", dataUri);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("public_id", publicId);
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const json = (await res.json()) as {
    secure_url?: string;
    public_id?: string;
    error?: { message?: string };
  };

  if (!res.ok || !json.secure_url || !json.public_id) {
    throw new Error(json.error?.message || "Cloudinary upload failed.");
  }

  return {
    secureUrl: json.secure_url,
    publicId: json.public_id,
  };
}

export async function deleteAvatarFromCloudinary({
  publicId,
  userId,
}: {
  publicId: string;
  userId: string;
}): Promise<boolean> {
  // Security check: only ever allow deleting assets inside this user's avatar folder
  const expectedPrefix = `proofly/avatars/${userId}/`;
  if (!publicId.startsWith(expectedPrefix)) {
    return false;
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  const timestamp = Math.floor(Date.now() / 1000);

  const signature = signCloudinaryParams(
    {
      invalidate: "true",
      public_id: publicId,
      timestamp,
    },
    apiSecret
  );

  const formData = new FormData();
  formData.append("public_id", publicId);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("invalidate", "true");
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) return false;
  const json = (await res.json()) as { result?: string };
  return json.result === "ok" || json.result === "not found";
}
