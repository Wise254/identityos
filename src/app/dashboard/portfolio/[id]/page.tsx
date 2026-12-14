import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { PortfolioEditForm } from "@/components/dashboard/portfolio-edit-form";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function PortfolioEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Fetch the project and verify ownership through identity
  const { data: project } = await supabase
    .from("portfolio_projects")
    .select("*, identities!inner(user_id)")
    .eq("id", id)
    .eq("identities.user_id", user?.id)
    .single();

  if (!project) {
    notFound();
  }

  // Fetch user's identities for the dropdown
  const { data: identities } = await supabase
    .from("identities")
    .select("id, full_name")
    .eq("user_id", user?.id);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-[#777777] mb-4">
          <Link href="/dashboard/portfolio" className="hover:text-[#171717] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Portfolio
          </Link>
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Edit Project</h2>
      </div>

      <PortfolioEditForm project={project} identities={identities || []} />
    </div>
  );
}