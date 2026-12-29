import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedGrid, AnimatedCard } from "@/components/dashboard/animated-grid";
import { PortfolioReorderButtons } from "@/components/dashboard/portfolio-reorder-actions";

export default async function PortfolioPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get user's identities
  const { data: identities } = await supabase
    .from("identities")
    .select("id")
    .eq("user_id", user?.id);

  const identityIds = identities?.map(i => i.id) || [];

  // Get all projects for these identities
  const { data: projects } = await supabase
    .from("portfolio_projects")
    .select("*, identities(full_name)")
    .in("identity_id", identityIds)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Portfolio</h2>
          <p className="text-[#777777] mt-1">Showcase your best work.</p>
        </div>
        <Link href="/dashboard/portfolio/new">
          <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5] gap-2">
            <Plus className="w-4 h-4" /> New Project
          </Button>
        </Link>
      </div>

      {!projects || projects.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <ImageIcon className="w-12 h-12 text-[#EAEAEA] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#171717]">No projects yet</h3>
          <p className="text-[#777777] mt-1 mb-6 max-w-sm mx-auto">
            You haven&apos;t added any portfolio projects. Start showcasing your work.
          </p>
          <Link 
            href="/dashboard/portfolio/new"
            className="inline-block bg-[#7657F6] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#6344e5] transition-colors"
          >
            Add your first project
          </Link>
        </div>
      ) : (
        <AnimatedGrid>
          {projects.map((project, index) => {
            const orderedIds = projects.map((p) => p.id);
            return (
            <AnimatedCard key={project.id}>
              <div className="bg-white border border-[#EAEAEA] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                <div className="h-48 bg-[#F8F8F6] relative overflow-hidden">
                  {project.featured_image_url ? (
                    <img src={project.featured_image_url} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ImageIcon className="w-10 h-10 text-[#D0D0D0]" />
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs font-semibold text-[#7657F6] uppercase tracking-wider mb-1">
                  {(project.identities as { full_name: string } | null)?.full_name || "Unknown Identity"}
                  </p>
                  <h3 className="text-lg font-semibold text-[#171717] mb-2">{project.title}</h3>
                  <p className="text-sm text-[#777777] mb-4 line-clamp-2 flex-1">
                    {project.short_description || "No description."}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-[#EAEAEA] mt-auto">
                    <span className="text-xs font-medium text-[#777777]">
                      {project.category || "General"}
                    </span>
                    <div className="flex items-center gap-2">
                      <PortfolioReorderButtons
                        projectId={project.id}
                        orderedIds={orderedIds}
                        index={index}
                      />
                      <Link 
                        href={`/dashboard/portfolio/${project.id}`}
                        className="text-sm font-medium text-[#7657F6] hover:text-[#6344e5]"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              </AnimatedCard>
            );
          })}
        </AnimatedGrid>
      )}
    </div>
  );
}