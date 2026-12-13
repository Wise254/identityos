import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { StudioEditor } from "@/components/dashboard/studio-editor";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function StudioPage({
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
    <div className="h-[calc(100vh-8rem)] flex flex-col -m-8">
      <div className="h-16 border-b border-[#EAEAEA] bg-white flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/identities" className="text-[#777777] hover:text-[#171717]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-sm font-semibold text-[#171717]">Studio: {identity.full_name}</h2>
            <p className="text-xs text-[#777777]">identityos.com/{identity.username}</p>
          </div>
        </div>
      </div>

      <StudioEditor identity={identity} />
    </div>
  );
}