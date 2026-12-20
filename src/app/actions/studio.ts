"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const themeSchema = z.object({
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  layout: z.enum(["classic", "minimal", "editorial", "dark", "bold"]),
  font: z.enum(["sans", "serif", "mono"]),
  radius: z.string().max(20),
  bgStyle: z.enum(["plain", "paper", "soft", "dark"]),
});

const sectionSchema = z.object({
  id: z.string(),
  type: z.string(),
  order: z.number().int().min(0),
  visible: z.boolean(),
  content: z.record(z.string(), z.unknown()),
  styles: z.record(z.string(), z.unknown()),
});

const saveStudioSchema = z.object({
  id: z.string().uuid(),
  template_id: z.string().max(50).nullable(),
  theme_config: themeSchema,
  website_document: z.object({
    version: z.number().int(),
    sections: z.array(sectionSchema),
  }),
});

export async function saveStudio(input: unknown) {
  try {
    const parsed = saveStudioSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false as const,
        error: parsed.error.issues[0]?.message || "Invalid input",
      };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Verify ownership
    const { data: existing } = await supabase
      .from("identities")
      .select("id, user_id, username")
      .eq("id", parsed.data.id)
      .single();

    if (!existing || existing.user_id !== user.id) {
      return { success: false as const, error: "Identity not found" };
    }

    const { error } = await supabase
      .from("identities")
      .update({
        theme_config: parsed.data.theme_config,
        website_document: parsed.data.website_document,
        template_id: parsed.data.template_id,
      })
      .eq("id", parsed.data.id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath(`/dashboard/studio/${parsed.data.id}`);
    revalidatePath(`/${existing.username}`);
    return { success: true as const };
  } catch (err) {
    console.error("saveStudio error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}