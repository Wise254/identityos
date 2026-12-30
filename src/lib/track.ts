"use client";

import { getOrCreateVisitorId, getOrCreateSessionId } from "./analytics-identity";

/**
 * Fire an analytics event from the client.
 * Used by TrackedLink, contact form, and QR tracker components.
 * Silently fails so analytics never break UX.
 */
export async function trackEvent(params: {
  identityId: string;
  eventType: string;
  path: string;
}) {
  try {
    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();

    await fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identityId: params.identityId,
        eventType: params.eventType,
        path: params.path,
        visitorId,
        sessionId,
      }),
    });
  } catch (err) {
    console.error("Track event error:", err);
  }
}