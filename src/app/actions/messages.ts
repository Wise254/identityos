"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleMessageRead(id: string, isRead: boolean) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    // Verify ownership through identity relationship
    const { data: existing } = await supabase
      .from("contact_submissions")
      .select("id, identity_id, identities!inner(user_id)")
      .eq("id", id)
      .single();

    const owner = existing?.identities && !Array.isArray(existing.identities)
      ? (existing.identities as { user_id: string }).user_id
      : Array.isArray(existing?.identities) && existing.identities[0]
      ? existing.identities[0].user_id
      : null;

    if (!existing || owner !== user.id) {
      return { success: false as const, error: "Message not found" };
    }

    const { error } = await supabase
      .from("contact_submissions")
      .update({ is_read: isRead })
      .eq("id", id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/messages");
    return { success: true as const };
  } catch (err) {
    console.error("toggleMessageRead error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function archiveMessage(id: string, archived: boolean) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("contact_submissions")
      .select("id, identity_id, identities!inner(user_id)")
      .eq("id", id)
      .single();

    const owner = existing?.identities && !Array.isArray(existing.identities)
      ? (existing.identities as { user_id: string }).user_id
      : Array.isArray(existing?.identities) && existing.identities[0]
      ? existing.identities[0].user_id
      : null;

    if (!existing || owner !== user.id) {
      return { success: false as const, error: "Message not found" };
    }

    const { error } = await supabase
      .from("contact_submissions")
      .update({ is_archived: archived })
      .eq("id", id);

    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/messages");
    return { success: true as const };
  } catch (err) {
    console.error("archiveMessage error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}

export async function deleteMessage(id: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false as const, error: "Not authenticated" };

    const { data: existing } = await supabase
      .from("contact_submissions")
      .select("id, identity_id, identities!inner(user_id)")
      .eq("id", id)
      .single();

    const owner = existing?.identities && !Array.isArray(existing.identities)
      ? (existing.identities as { user_id: string }).user_id
      : Array.isArray(existing?.identities) && existing.identities[0]
      ? existing.identities[0].user_id
      : null;

    if (!existing || owner !== user.id) {
      return { success: false as const, error: "Message not found" };
    }

    const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
    if (error) return { success: false as const, error: error.message };

    revalidatePath("/dashboard/messages");
    return { success: true as const };
  } catch (err) {
    console.error("deleteMessage error:", err);
    return { success: false as const, error: "An unexpected error occurred." };
  }
}