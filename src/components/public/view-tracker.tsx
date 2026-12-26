"use client";

import { useEffect } from "react";

export function ViewTracker({
  profileId,
  projectId,
  eventType,
}: {
  profileId: string;
  projectId?: string | null;
  eventType: "profile_view" | "project_view";
}) {
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/analytics/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, projectId: projectId ?? null, eventType }),
      signal: controller.signal,
    }).catch(() => {
      // Analytics errors should never disrupt public reading experience
    });

    return () => controller.abort();
  }, [profileId, projectId, eventType]);

  return null;
}
