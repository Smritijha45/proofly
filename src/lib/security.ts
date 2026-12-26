import "server-only";
import crypto from "crypto";
import type { NextRequest } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";

export function generateRequestToken(): { token: string; tokenHash: string } {
  // 256-bit cryptographically secure random token (base64url encoded)
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

export function isValidTokenFormat(token: string): boolean {
  return /^[A-Za-z0-9_-]{32,128}$/.test(token);
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "unknown";
}

export function hashIdentifier(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex").slice(0, 32);
}

export async function checkRateLimit(
  adminClient: SupabaseClient,
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const now = new Date();
  const windowStartCutoff = new Date(now.getTime() - windowSeconds * 1000);

  const { data: existing } = await adminClient
    .from("submission_rate_limits")
    .select("key, count, window_start")
    .eq("key", key)
    .maybeSingle();

  if (!existing) {
    await adminClient.from("submission_rate_limits").insert({
      key,
      count: 1,
      window_start: now.toISOString(),
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const existingStart = new Date(existing.window_start);
  if (existingStart < windowStartCutoff) {
    await adminClient
      .from("submission_rate_limits")
      .update({ count: 1, window_start: now.toISOString() })
      .eq("key", key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    const elapsedSeconds = Math.floor((now.getTime() - existingStart.getTime()) / 1000);
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, windowSeconds - elapsedSeconds),
    };
  }

  await adminClient
    .from("submission_rate_limits")
    .update({ count: existing.count + 1 })
    .eq("key", key);

  return { allowed: true, retryAfterSeconds: 0 };
}

export function verifyHmacSignature(
  rawBody: string,
  signature: string | null,
  secret: string
): boolean {
  if (!signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  let providedBuf: Buffer;
  try {
    providedBuf = Buffer.from(signature, "hex");
  } catch {
    return false;
  }

  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
