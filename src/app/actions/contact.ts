"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { headers } from "next/headers";

const contactSchema = z.object({
  identityId: z.string().uuid("Invalid identity"),
  senderName: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .max(100, "Name is too long")
    .regex(/^[a-zA-Z\s'.-]+$/, "Name contains invalid characters"),
  senderEmail: z
    .string()
    .email("Invalid email format")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Please provide a real email address"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long")
    .refine((val) => val.trim().length >= 10, "Message cannot be only spaces"),
  honeypot: z.string().max(0, "Spam detected").optional(),
});

type ContactResult = {
  success: boolean;
  error?: string;
};

export async function submitContact(data: {
  identityId: string;
  senderName: string;
  senderEmail: string;
  message: string;
  honeypot?: string;
}): Promise<ContactResult> {
  try {
    // 1. Validate input
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((e) => e.message).join(" • ");
      return {
        success: false,
        error: errors || "Invalid input",
      };
    }

    // 2. Extract IP and user agent from headers
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || "";
    const forwarded = headersList.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

    // 2a. Basic bot heuristic
    if (/bot|crawler|spider/i.test(userAgent)) {
      return { success: false, error: "Request rejected" };
    }

    // 2b. Hash the IP for privacy
    const ipHashBuffer = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(ip)
    );
    const ipHash = Array.from(new Uint8Array(ipHashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const supabase = await createClient();

    // 2c. Clean up old rate-limit records (best-effort)
    try {
      await supabase.rpc("cleanup_old_rate_limits");
    } catch {
      // Ignore — the cleanup function may not exist on all environments
    }

    // 2d. Count recent submissions from this IP
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count: recentCount } = await supabase
      .from("contact_rate_limits")
      .select("*", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", tenMinutesAgo);

    if ((recentCount || 0) >= 3) {
      return {
        success: false,
        error: "Too many messages sent recently. Please wait a few minutes and try again.",
      };
    }

    // 3. Insert the submission
    const { error: insertError } = await supabase
      .from("contact_submissions")
      .insert({
        identity_id: parsed.data.identityId,
        sender_name: parsed.data.senderName.trim(),
        sender_email: parsed.data.senderEmail.trim().toLowerCase(),
        message: parsed.data.message.trim(),
      });

    if (insertError) {
      console.error("Contact insert error:", insertError);
      return { success: false, error: "Could not save your message. Please try again." };
    }

    // 4. Record this submission for rate limiting
    await supabase.from("contact_rate_limits").insert({
      ip_hash: ipHash,
    });

    return { success: true };
  } catch (err) {
    console.error("Contact submission error:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}