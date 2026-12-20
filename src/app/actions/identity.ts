"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const updateIdentitySchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().min(1).max(200),
  professional_title: z.string().max(200).nullable(),
  bio: z.string().max(5000).nullable(),
  location: z.string().max(200).nullable(),
  is_published: z.boolean(),
  discoverable: z.boolean(),
  skills: z.array(z.string().max(50)).max(50),
  profile_image_url: z.string().url().nullable().optional(),
  cover_image_url: z.string().url().nullable().optional(),
});

export async function updateIdentity(input: unknown) {
  try {
    const parsed = updateIdentitySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Verify ownership
    const { data: existing } = await supabase
      .from("identities")
      .select("id, user_id")
      .eq("id", parsed.data.id)
      .single();

    if (!existing || existing.user_id !== user.id) {
      return { success: false as const, error: "Identity not found" };
    }

    const { error } = await supabase
      .from("identities")
      .update({
        full_name: parsed.data.full_name,
        professional_title: parsed.data.professional_title,
        bio: parsed.data.bio,
        location: parsed.data.location,
        is_published: parsed.data.is_published,
        discoverable: parsed.data.discoverable,
        skills: parsed.data.skills,
        profile_image_url: parsed.data.profile_image_url ?? null,
        cover_image_url: parsed.data.cover_image_url ?? null,
      })
      .eq("id", parsed.data.id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/identities");
    revalidatePath(`/dashboard/identities/${parsed.data.id}`);
    return { success: true as const };
  } catch (err) {
    console.error("updateIdentity error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

const createIdentitySchema = z.object({
  username: z
    .string()
    .min(3)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Username may only contain lowercase letters, numbers, and hyphens"),
  full_name: z.string().min(1).max(200),
  professional_title: z.string().max(200).optional(),
});

const RESERVED_USERNAMES = [
  "login", "signup", "dashboard", "api", "_next", "onboarding",
  "admin", "features", "templates", "explore", "pricing", "about",
  "blog", "contact", "forgot-password", "reset-password", "card",
];

export async function createIdentity(input: unknown) {
  try {
    const parsed = createIdentitySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const username = parsed.data.username.toLowerCase();
    if (RESERVED_USERNAMES.includes(username)) {
      return { success: false as const, error: "That username is reserved. Please choose another." };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: created, error } = await supabase
      .from("identities")
      .insert({
        user_id: user.id,
        username,
        full_name: parsed.data.full_name,
        professional_title: parsed.data.professional_title || null,
      })
      .select("id, username")
      .single();

    if (error) {
      if (error.code === "23505") {
        return { success: false as const, error: "This username is already taken. Please try another." };
      }
      return { success: false as const, error: error.message };
    }

    revalidatePath("/dashboard/identities");
    return { success: true as const, identity: created };
  } catch (err) {
    console.error("createIdentity error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}