"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const updateCardSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  title: z.string().max(200).nullable(),
  company: z.string().max(200).nullable(),
  email: z.string().email().nullable().or(z.literal("").transform(() => null)),
  phone: z.string().max(50).nullable(),
  website: z.string().max(300).nullable(),
  is_published: z.boolean(),
  visibility: z.enum(["public", "unlisted", "private"]),
  brand_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  background_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  accent_style: z.enum(["gradient", "solid", "minimal"]).optional(),
});

export async function updateCard(input: unknown) {
  try {
    const parsed = updateCardSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("business_cards")
      .select("id, user_id")
      .eq("id", parsed.data.id)
      .single();

    if (!existing || existing.user_id !== user.id) {
      return { success: false as const, error: "Card not found" };
    }

    const { error } = await supabase
      .from("business_cards")
      .update({
        name: parsed.data.name,
        title: parsed.data.title,
        company: parsed.data.company,
        email: parsed.data.email,
        phone: parsed.data.phone,
        website: parsed.data.website,
        is_published: parsed.data.is_published,
        visibility: parsed.data.visibility,
        brand_color: parsed.data.brand_color,
        background_color: parsed.data.background_color,
        accent_style: parsed.data.accent_style,
      })
      .eq("id", parsed.data.id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/cards");
    revalidatePath(`/dashboard/cards/${parsed.data.id}`);
    return { success: true as const };
  } catch (err) {
    console.error("updateCard error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function duplicateCard(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: original } = await supabase
      .from("business_cards")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (!original) return { success: false as const, error: "Card not found" };

    const newSlug = `${original.slug}-copy-${Math.random().toString(36).substring(2, 6)}`;

    const { error } = await supabase.from("business_cards").insert({
      user_id: user.id,
      slug: newSlug,
      name: original.name,
      title: original.title,
      company: original.company,
      email: original.email,
      phone: original.phone,
      website: original.website,
      is_published: false, // duplicated as draft
      visibility: original.visibility || "public",
    });

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/cards");
    return { success: true as const };
  } catch (err) {
    console.error("duplicateCard error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function deleteCard(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("business_cards")
      .select("id, user_id")
      .eq("id", id)
      .single();

    if (!existing || existing.user_id !== user.id) {
      return { success: false as const, error: "Card not found" };
    }

    const { error } = await supabase.from("business_cards").delete().eq("id", id);
    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/cards");
    return { success: true as const };
  } catch (err) {
    console.error("deleteCard error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

const createCardSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Card URL may only contain lowercase letters, numbers, and hyphens"),
  name: z.string().min(1).max(200),
  title: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(50).optional(),
  website: z.string().max(300).optional(),
});

export async function createCard(input: unknown) {
  try {
    const parsed = createCardSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { error } = await supabase.from("business_cards").insert({
      user_id: user.id,
      slug: parsed.data.slug.toLowerCase(),
      name: parsed.data.name,
      title: parsed.data.title || null,
      company: parsed.data.company || null,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      website: parsed.data.website || null,
      is_published: true, // new cards are published by default
      visibility: "public",
    });

    if (error) {
      if (error.code === "23505") {
        return { success: false as const, error: "This URL is already taken. Try another one." };
      }
      return { success: false as const, error: error.message };
    }

    revalidatePath("/dashboard/cards");
    return { success: true as const };
  } catch (err) {
    console.error("createCard error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}