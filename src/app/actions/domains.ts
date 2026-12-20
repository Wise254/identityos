"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const domainSchema = z.object({
  domain: z
    .string()
    .min(3)
    .max(253)
    .regex(/^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/i, "Invalid domain format")
    .refine((d) => !d.includes("localhost"), "Invalid domain")
    .refine((d) => !d.endsWith(".local"), "Invalid domain"),
  identityId: z.string().uuid().nullable(),
});

export async function addDomain(input: { domain: string; identityId: string | null }) {
  try {
    const parsed = domainSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Cryptographically secure token — server-side only
    const token = crypto.randomUUID().replace(/-/g, "");

    const { error } = await supabase.from("domains").insert({
      user_id: user.id,
      identity_id: parsed.data.identityId,
      domain: parsed.data.domain.toLowerCase(),
      verification_token: token,
    });

    if (error) {
      if (error.code === "23505") {
        return { success: false as const, error: "This domain has already been added." };
      }
      return { success: false as const, error: error.message };
    }

    return { success: true as const };
  } catch (err) {
    console.error("addDomain error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function deleteDomain(domainId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("domains")
      .select("id, user_id")
      .eq("id", domainId)
      .single();

    if (!existing || existing.user_id !== user.id) {
      return { success: false as const, error: "Domain not found" };
    }

    const { error } = await supabase.from("domains").delete().eq("id", domainId);
    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/domains");
    return { success: true as const };
  } catch (err) {
    console.error("deleteDomain error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}