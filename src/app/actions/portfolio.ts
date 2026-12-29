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
  role: z.string().max(200).nullable().optional(),
  duration: z.string().max(100).nullable().optional(),
  client: z.string().max(200).nullable().optional(),
  problem: z.string().max(5000).nullable().optional(),
  process: z.string().max(5000).nullable().optional(),
  solution: z.string().max(5000).nullable().optional(),
  results: z.string().max(5000).nullable().optional(),
  live_url: z.string().url().nullable().optional().or(z.literal("").transform(() => null)),
  repo_url: z.string().url().nullable().optional().or(z.literal("").transform(() => null)),
  gallery_urls: z.array(z.string().url()).max(20).optional(),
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
        role: parsed.data.role ?? null,
        duration: parsed.data.duration ?? null,
        client: parsed.data.client ?? null,
        problem: parsed.data.problem ?? null,
        process: parsed.data.process ?? null,
        solution: parsed.data.solution ?? null,
        results: parsed.data.results ?? null,
        live_url: parsed.data.live_url ?? null,
        repo_url: parsed.data.repo_url ?? null,
        gallery_urls: parsed.data.gallery_urls ?? [],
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

export async function reorderProjects(orderedIds: string[]) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Verify all projects belong to user
    const { data: projects } = await supabase
      .from("portfolio_projects")
      .select("id, identities!inner(user_id)")
      .in("id", orderedIds);

    if (!projects || projects.length !== orderedIds.length) {
      return { success: false as const, error: "Some projects not found" };
    }

    // Update each project's sort_order
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i];
      const project = projects.find((p) => p.id === id);
      const owner = project?.identities && !Array.isArray(project.identities)
        ? (project.identities as { user_id: string }).user_id
        : Array.isArray(project?.identities) && project.identities[0]
        ? project.identities[0].user_id
        : null;

      if (owner !== user.id) continue;

      await supabase
        .from("portfolio_projects")
        .update({ sort_order: i })
        .eq("id", id);
    }

    revalidatePath("/dashboard/portfolio");
    return { success: true as const };
  } catch (err) {
    console.error("reorderProjects error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}