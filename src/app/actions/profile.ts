"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const updateProfileSchema = z.object({
  full_name: z.string().min(1).max(200),
});

export async function updateProfile(input: unknown) {
  try {
    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: parsed.data.full_name })
      .eq("id", user.id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/settings");
    return { success: true as const };
  } catch (err) {
    console.error("updateProfile error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}