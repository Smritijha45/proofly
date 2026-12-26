import { NextResponse, type NextRequest } from "next/server";
import { isAdminSupabaseConfigured, isRazorpayConfigured } from "@/lib/env";
import { verifyHmacSignature } from "@/lib/security";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Razorpay subscription webhook handler (ready for future billing activation).
 *
 * Security invariants enforced:
 * 1. Verifies X-Razorpay-Signature HMAC-SHA256 against RAZORPAY_WEBHOOK_SECRET.
 * 2. Deduplicates events via payment_events.event_id UNIQUE constraint.
 * 3. Updates subscriptions and profiles.plan exclusively via service_role.
 */
export async function POST(request: NextRequest) {
  if (!isRazorpayConfigured()) {
    return NextResponse.json(
      { error: "Payment processing is not yet enabled." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET!;

  if (!verifyHmacSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  if (!isAdminSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database service role not configured." },
      { status: 503 }
    );
  }

  let payload: {
    event?: string;
    payload?: {
      subscription?: {
        entity?: {
          id?: string;
          customer_id?: string;
          status?: string;
          current_start?: number;
          current_end?: number;
          notes?: { user_id?: string };
        };
      };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const eventId =
    request.headers.get("x-razorpay-event-id") ||
    `${payload.event || "unknown"}:${payload.payload?.subscription?.entity?.id || Date.now()}`;
  const eventType = payload.event || "unknown";

  const admin = createAdminClient();

  // Idempotency guard: ignore duplicate event deliveries
  const { error: logError } = await admin.from("payment_events").insert({
    provider: "razorpay",
    event_id: eventId,
    event_type: eventType,
    payload,
  });

  if (logError?.code === "23505") {
    return NextResponse.json({ received: true, duplicate: true });
  }

  const subEntity = payload.payload?.subscription?.entity;
  const userId = subEntity?.notes?.user_id;

  if (userId && subEntity?.id) {
    const isActive = eventType === "subscription.activated" || eventType === "subscription.charged";
    const isCancelled = eventType === "subscription.cancelled" || eventType === "subscription.halted";

    const nextPlan = isActive ? "pro" : isCancelled ? "free" : undefined;
    const nextStatus = isActive
      ? "active"
      : eventType === "subscription.halted"
        ? "past_due"
        : eventType === "subscription.cancelled"
          ? "cancelled"
          : undefined;

    if (nextPlan && nextStatus) {
      await admin
        .from("subscriptions")
        .upsert(
          {
            user_id: userId,
            plan: nextPlan,
            status: nextStatus,
            provider: "razorpay",
            provider_customer_id: subEntity.customer_id ?? null,
            provider_subscription_id: subEntity.id,
            current_period_start: subEntity.current_start
              ? new Date(subEntity.current_start * 1000).toISOString()
              : null,
            current_period_end: subEntity.current_end
              ? new Date(subEntity.current_end * 1000).toISOString()
              : null,
          },
          { onConflict: "user_id" }
        );

      await admin
        .from("profiles")
        .update({ plan: nextPlan })
        .eq("id", userId);
    }
  }

  await admin
    .from("payment_events")
    .update({ processed_at: new Date().toISOString() })
    .eq("event_id", eventId);

  return NextResponse.json({ received: true });
}
