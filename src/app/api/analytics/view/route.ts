import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isAdminSupabaseConfigured } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp, hashIdentifier } from "@/lib/security";

const viewSchema = z.object({
  profileId: z.string().uuid(),
  projectId: z.string().uuid().optional().nullable(),
  eventType: z.enum(["profile_view", "project_view", "link_click"]),
});

export async function POST(request: NextRequest) {
  if (!isAdminSupabaseConfigured()) {
    return NextResponse.json({ recorded: false }, { status: 202 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const parsed = viewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid analytics event" }, { status: 400 });
  }

  const admin = createAdminClient();
  const ipHash = hashIdentifier(getClientIp(request));
  const rateKey = `view:${ipHash}:${parsed.data.projectId || parsed.data.profileId}:${parsed.data.eventType}`;

  // Max 1 recorded view per IP per target per 10 minutes
  const rate = await checkRateLimit(admin, rateKey, 1, 600);
  if (!rate.allowed) {
    return NextResponse.json({ recorded: false, deduped: true }, { status: 202 });
  }

  // Verify target exists (and project is published if specified)
  if (parsed.data.projectId) {
    const { data: project } = await admin
      .from("projects")
      .select("id, user_id, status")
      .eq("id", parsed.data.projectId)
      .eq("user_id", parsed.data.profileId)
      .eq("status", "published")
      .maybeSingle();

    if (!project) {
      return NextResponse.json({ recorded: false }, { status: 404 });
    }

    if (parsed.data.eventType === "project_view") {
      await admin.rpc("increment_project_view", { p_project_id: project.id });
    }
  } else {
    const { data: profile } = await admin
      .from("profiles")
      .select("id")
      .eq("id", parsed.data.profileId)
      .not("username", "is", null)
      .maybeSingle();

    if (!profile) {
      return NextResponse.json({ recorded: false }, { status: 404 });
    }
  }

  await admin.from("profile_events").insert({
    profile_id: parsed.data.profileId,
    project_id: parsed.data.projectId ?? null,
    event_type: parsed.data.eventType,
  });

  return NextResponse.json({ recorded: true }, { status: 201 });
}
