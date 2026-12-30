"use client";

import { useEffect, useRef } from "react";
import { getOrCreateVisitorId, getOrCreateSessionId } from "@/lib/analytics-identity";

export function AnalyticsTracker({
  identityId,
  isOwner,
  eventType = "page_view",
}: {
  identityId: string;
  isOwner: boolean;
  eventType?: string;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (isOwner) return;
    if (tracked.current) return;
    tracked.current = true;

    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identityId,
        eventType,
        path: window.location.pathname,
        visitorId,
        sessionId,
      }),
    })
      .then((res) => {
        if (!res.ok) console.error("Analytics track failed:", res.status);
      })
      .catch((err) => {
        console.error("Analytics track error:", err);
      });
  }, [identityId, isOwner, eventType]);

  return null;
}