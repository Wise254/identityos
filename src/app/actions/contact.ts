"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { headers } from "next/headers";
import crypto from "crypto";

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
      return { success: false, error: errors || "Invalid input" };
    }

    // 2. Extract IP and user agent
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || "";
    const forwarded = headersList.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

    // 2a. Bot heuristic
    if (/bot|crawler|spider/i.test(userAgent)) {
      return { success: false, error: "Request rejected" };
    }

    // 2b. Hash the IP (privacy)
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");

    const supabase = await createClient();

    // 2c. ATOMIC rate limit check + insert
    //     Single DB function call — race-resistant
    const { data: allowed, error: rateError } = await supabase.rpc(
      "check_contact_rate_limit",
      {
        p_ip_hash: ipHash,
        p_max_requests: 3,
        p_window_minutes: 10,
      }
    );

    if (rateError) {
      console.error("Rate limit check error:", rateError);
      return { success: false, error: "Could not process your request. Please try again." };
    }

    if (!allowed) {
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

    return { success: true };
  } catch (err) {
    console.error("Contact submission error:", err);
    return { success: false, error: "An unexpected error occurred." };
  }
}