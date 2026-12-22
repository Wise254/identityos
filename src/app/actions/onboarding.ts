"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

const onboardingStateSchema = z.object({
  step: z.enum(["welcome", "profession", "details", "goals", "design", "identity"]),
  profession: z.string().max(50).optional(),
  fullName: z.string().max(200).optional(),
  username: z.string().max(80).optional(),
  title: z.string().max(200).optional(),
  bio: z.string().max(2000).optional(),
  goals: z.array(z.string().max(50)).max(20).optional(),
  designPreference: z.string().max(50).optional(),
});

export async function saveOnboardingProgress(input: unknown) {
  try {
    const parsed = onboardingStateSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: "Invalid progress data" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { error } = await supabase
      .from("profiles")
      .update({ onboarding_state: parsed.data })
      .eq("id", user.id);

    if (error) return { success: false as const, error: error.message };
    return { success: true as const };
  } catch (err) {
    console.error("saveOnboardingProgress error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function clearOnboardingProgress() {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { success: false as const, error: "Not authenticated" };
  
      const { error } = await supabase
        .from("profiles")
        .update({ onboarding_state: {} })
        .eq("id", user.id);
  
      if (error) return { success: false as const, error: error.message };
      return { success: true as const };
    } catch (err) {
      console.error("clearOnboardingProgress error:", err);
      return { success: false as const, error: "An unexpected error occurred." };
    }
  }