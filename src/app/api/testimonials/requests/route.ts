import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, getAppUrl } from "@/lib/env";
import { generateRequestToken } from "@/lib/security";
import { testimonialRequestSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = testimonialRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request details." },
      { status: 400 }
    );
  }

  // Confirm the project belongs to the authenticated user
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, title, slug")
    .eq("id", parsed.data.project_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError || !project) {
    return NextResponse.json(
      { error: "Selected project was not found in your workspace." },
      { status: 404 }
    );
  }

  const { token, tokenHash } = generateRequestToken();
  const expiresAt = new Date(
    Date.now() + parsed.data.expires_in_days * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: inserted, error: insertError } = await supabase
    .from("testimonial_requests")
    .insert({
      user_id: user.id,
      project_id: project.id,
      client_name: parsed.data.client_name,
      client_email: parsed.data.client_email || null,
      token_hash: tokenHash,
      expires_at: expiresAt,
    })
    .select("id, user_id, project_id, client_name, client_email, expires_at, submitted_at, revoked_at, created_at")
    .single();

  if (insertError || !inserted) {
    return NextResponse.json(
      { error: insertError?.message ?? "Could not create request link." },
      { status: 500 }
    );
  }

  const origin = request.headers.get("origin") || getAppUrl();
  const shareUrl = `${origin.replace(/\/+$/, "")}/request/${token}`;

  return NextResponse.json(
    {
      request: {
        ...inserted,
        project,
      },
      shareUrl,
    },
    { status: 201 }
  );
}
