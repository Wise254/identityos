"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import { revalidatePath } from "next/cache";

const updateProjectSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  category: z.string().max(100).nullable(),
  short_description: z.string().max(500).nullable(),
  detailed_description: z.string().max(20000).nullable(),
  is_published: z.boolean(),
  visibility: z.enum(["public", "unlisted", "private"]),
  identity_id: z.string().uuid(),
});

export async function updateProject(input: unknown) {
  try {
    const parsed = updateProjectSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false as const, error: parsed.error.issues[0]?.message || "Invalid input" };
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Verify ownership through identity relationship
    const { data: existing } = await supabase
      .from("portfolio_projects")
      .select("id, identity_id, identities!inner(user_id)")
      .eq("id", parsed.data.id)
      .single();

    const identityOwner = existing?.identities && !Array.isArray(existing.identities)
      ? (existing.identities as { user_id: string }).user_id
      : Array.isArray(existing?.identities) && existing.identities[0]
      ? existing.identities[0].user_id
      : null;

    if (!existing || identityOwner !== user.id) {
      return { success: false as const, error: "Project not found" };
    }

    // Verify the target identity belongs to the user too
    const { data: targetIdentity } = await supabase
      .from("identities")
      .select("id, user_id")
      .eq("id", parsed.data.identity_id)
      .single();

    if (!targetIdentity || targetIdentity.user_id !== user.id) {
      return { success: false as const, error: "Target identity not found" };
    }

    const { error } = await supabase
      .from("portfolio_projects")
      .update({
        title: parsed.data.title,
        category: parsed.data.category,
        short_description: parsed.data.short_description,
        detailed_description: parsed.data.detailed_description,
        is_published: parsed.data.is_published,
        visibility: parsed.data.visibility,
        identity_id: parsed.data.identity_id,
      })
      .eq("id", parsed.data.id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/portfolio");
    revalidatePath(`/dashboard/portfolio/${parsed.data.id}`);
    return { success: true as const };
  } catch (err) {
    console.error("updateProject error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function deleteProject(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("portfolio_projects")
      .select("id, identities!inner(user_id)")
      .eq("id", id)
      .single();

    const identityOwner = existing?.identities && !Array.isArray(existing.identities)
      ? (existing.identities as { user_id: string }).user_id
      : Array.isArray(existing?.identities) && existing.identities[0]
      ? existing.identities[0].user_id
      : null;

    if (!existing || identityOwner !== user.id) {
      return { success: false as const, error: "Project not found" };
    }

    const { error } = await supabase.from("portfolio_projects").delete().eq("id", id);
    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/portfolio");
    return { success: true as const };
  } catch (err) {
    console.error("deleteProject error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}