import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { IdentityEditForm } from "@/components/dashboard/identity-edit-form";

export default async function IdentityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: identity } = await supabase
    .from("identities")
    .select("*")
    .eq("id", id)
    .eq("user_id", user?.id)
    .single();

  if (!identity) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Edit Identity</h2>
        <p className="text-[#777777] mt-1">Update your public profile details.</p>
      </div>
      
      <IdentityEditForm identity={identity} />
    </div>
  );
}