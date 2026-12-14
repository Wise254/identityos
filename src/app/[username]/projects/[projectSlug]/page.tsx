import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Code, Clock, User } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ username: string; projectSlug: string }>;
}) {
  const { username, projectSlug } = await params;

  const reserved = ["login", "signup", "dashboard", "api", "_next", "onboarding"];
  if (reserved.includes(username)) {
    notFound();
  }

  const supabase = await createClient();

  // Fetch identity first
  const { data: identity } = await supabase
    .from("identities")
    .select("*")
    .eq("username", username)
    .eq("is_published", true)
    .single();

  if (!identity) {
    notFound();
  }

  // Fetch the specific project
  const { data: project } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("identity_id", identity.id)
    .eq("slug", projectSlug)
    .eq("is_published", true)
    .single();

  if (!project) {
    notFound();
  }

  const theme = identity.theme_config || { accentColor: "#7657F6", layout: "classic" };
  const isMinimal = theme.layout === "minimal";

  return (
    <div className={`min-h-screen ${isMinimal ? "bg-[#F9F9F8]" : "bg-[#F8F8F6]"}`}>
      {/* Nav */}
      <nav className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href={`/${username}`}
            className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {identity.full_name}
          </Link>
          <Link href="/" className="text-lg font-semibold tracking-tight text-[#171717]">
            IdentityOS
          </Link>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="mb-12">
          {project.category && (
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-3"
              style={{ color: theme.accentColor }}
            >
              {project.category}
            </p>
          )}
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#171717]">
            {project.title}
          </h1>
          {project.short_description && (
            <p className="text-xl text-[#777777] mt-6 leading-relaxed">
              {project.short_description}
            </p>
          )}
        </div>

        {/* Metadata */}
        <div className="flex flex-wrap gap-4 mb-12 pb-12 border-b border-[#EAEAEA]">
          {project.role && (
            <div className="flex items-center gap-2 text-sm text-[#777777]">
              <User className="w-4 h-4" style={{ color: theme.accentColor }} />
              <span>{project.role}</span>
            </div>
          )}
          {project.duration && (
            <div className="flex items-center gap-2 text-sm text-[#777777]">
              <Clock className="w-4 h-4" style={{ color: theme.accentColor }} />
              <span>{project.duration}</span>
            </div>
          )}
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium hover:underline"
              style={{ color: theme.accentColor }}
            >
              <ExternalLink className="w-4 h-4" /> Live project
            </a>
          )}
          {project.repo_url && (
            <a
              href={project.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm font-medium hover:underline"
              style={{ color: theme.accentColor }}
            >
              <Code className="w-4 h-4" /> Repository
            </a>
          )}
        </div>

        {/* Featured Image */}
        {project.featured_image_url && (
          <div className="mb-12 rounded-3xl overflow-hidden border border-[#EAEAEA] shadow-sm">
            <img
              src={project.featured_image_url}
              alt={project.title}
              className="w-full h-auto"
            />
          </div>
        )}

        {/* Detailed description */}
        {project.detailed_description && (
          <div className="prose prose-lg max-w-none text-[#333] leading-relaxed whitespace-pre-wrap">
            {project.detailed_description}
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 pt-12 border-t border-[#EAEAEA] text-center">
          <Link
            href={`/${username}`}
            className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
            style={{ color: theme.accentColor }}
          >
            <ArrowLeft className="w-4 h-4" /> View full profile
          </Link>
        </div>
      </div>
    </div>
  );
}