import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const ALLOWED_EVENTS = [
    "page_view",
    "project_view",
    "project_click",
    "email_click",
    "phone_click",
    "contact_submission",
    "qr_visit",
    "cta_click",
    "social_click",
  ] as const;
  
  const trackSchema = z.object({
    identityId: z.string().uuid(),
    eventType: z.enum(ALLOWED_EVENTS),
    path: z.string().max(500),
    visitorId: z.string().max(100),
    sessionId: z.string().max(100),
  });

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const supabase = await createClient();

    // Detect device from user agent
    const userAgent = request.headers.get("user-agent") || "";
    let deviceType = "desktop";
    if (/mobile/i.test(userAgent)) deviceType = "mobile";
    else if (/tablet|ipad/i.test(userAgent)) deviceType = "tablet";

    // Skip bot traffic
    if (/bot|crawler|spider/i.test(userAgent)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const { error: insertError } = await supabase.from("analytics_events").insert({
        identity_id: parsed.data.identityId,
        event_type: parsed.data.eventType,
        path: parsed.data.path,
        device_type: deviceType,
        visitor_id: parsed.data.visitorId,
        session_id: parsed.data.sessionId,
      });
  
      if (insertError) {
        console.error("Analytics insert error:", insertError);
        return NextResponse.json({ error: "Insert failed" }, { status: 500 });
      }
  
      return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Analytics track error:", err);
    return NextResponse.json({ error: "Failed to track" }, { status: 500 });
  }
}