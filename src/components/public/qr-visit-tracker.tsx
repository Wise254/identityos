"use client";

import { useEffect, useRef } from "react";
import { getOrCreateVisitorId, getOrCreateSessionId } from "@/lib/analytics-identity";

/**
 * Fires a "qr_visit" event when the card page is visited via a QR code link (?src=qr).
 * Requires an identityId — but card pages don't have one directly.
 * We use the card's own user's identity if available, or skip tracking if not.
 */
export function QRVisitTracker({
  identityId,
}: {
  identityId: string | null;
}) {
  const tracked = useRef(false);

  useEffect(() => {
    if (!identityId) return;
    if (tracked.current) return;
    tracked.current = true;

    // Check if ?src=qr is in the URL
    const params = new URLSearchParams(window.location.search);
    if (params.get("src") !== "qr") return;

    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identityId,
        eventType: "qr_visit",
        path: window.location.pathname,
        visitorId,
        sessionId,
      }),
    }).catch(() => {});
  }, [identityId]);

  return null;
}