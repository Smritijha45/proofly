import { NextResponse, type NextRequest } from "next/server";
import { isAdminSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  checkRateLimit,
  getClientIp,
  hashIdentifier,
  hashToken,
  isValidTokenFormat,
} from "@/lib/security";
import { clientTestimonialSubmissionSchema } from "@/lib/validators";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  if (!isAdminSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Server configuration missing SUPABASE_SERVICE_ROLE_KEY." },
      { status: 503 }
    );
  }

  const { token } = await context.params;
  if (!isValidTokenFormat(token)) {
    return NextResponse.json(
      { error: "This testimonial request link is invalid." },
      { status: 400 }
    );
  }

  const admin = createAdminClient();
  const ipHash = hashIdentifier(getClientIp(request));
  const tokenHash = hashToken(token);

  // Rate limit per IP (10 submissions per hour) and per token (5 attempts per 15 min)
  const [ipLimit, tokenLimit] = await Promise.all([
    checkRateLimit(admin, `testimonial_ip:${ipHash}`, 10, 3600),
    checkRateLimit(admin, `testimonial_tok:${tokenHash.slice(0, 24)}`, 5, 900),
  ]);

  if (!ipLimit.allowed || !tokenLimit.allowed) {
    const retryAfter = Math.max(
      ipLimit.retryAfterSeconds,
      tokenLimit.retryAfterSeconds
    );
    return NextResponse.json(
      { error: "Too many attempts. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfter) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = clientTestimonialSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please review your feedback." },
      { status: 400 }
    );
  }

  // Look up request by SHA-256 hash
  const { data: reqRow } = await admin
    .from("testimonial_requests")
    .select("id, user_id, project_id, expires_at, submitted_at, revoked_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (!reqRow) {
    return NextResponse.json(
      { error: "This testimonial link was not found or is no longer valid." },
      { status: 404 }
    );
  }

  if (reqRow.revoked_at) {
    return NextResponse.json(
      { error: "This testimonial link has been revoked by its owner." },
      { status: 410 }
    );
  }

  if (reqRow.submitted_at) {
    return NextResponse.json(
      { error: "Feedback has already been submitted with this one-time link." },
      { status: 409 }
    );
  }

  if (new Date(reqRow.expires_at).getTime() <= Date.now()) {
    return NextResponse.json(
      { error: "This testimonial link has expired. Ask the owner for a new link." },
      { status: 410 }
    );
  }

  // Atomically consume the one-time token (protects against parallel double-submit)
  const submittedAt = new Date().toISOString();
  const { data: consumed, error: consumeError } = await admin
    .from("testimonial_requests")
    .update({ submitted_at: submittedAt })
    .eq("id", reqRow.id)
    .is("submitted_at", null)
    .is("revoked_at", null)
    .select("id")
    .maybeSingle();

  if (consumeError || !consumed) {
    return NextResponse.json(
      { error: "This one-time link has already been used." },
      { status: 409 }
    );
  }

  const { error: insertError } = await admin.from("testimonials").insert({
    user_id: reqRow.user_id,
    project_id: reqRow.project_id,
    request_id: reqRow.id,
    client_name: parsed.data.client_name,
    client_role: parsed.data.client_role,
    company: parsed.data.company || "",
    client_email: parsed.data.client_email || null,
    feedback: parsed.data.feedback,
    status: "pending",
  });

  if (insertError) {
    // Roll back consumption on unexpected insert failure
    await admin
      .from("testimonial_requests")
      .update({ submitted_at: null })
      .eq("id", reqRow.id);

    return NextResponse.json(
      { error: "Could not save your feedback. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 201 });
}
