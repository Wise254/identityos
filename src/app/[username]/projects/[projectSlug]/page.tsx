import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Code, Clock, User } from "lucide-react";
import { AnalyticsTracker } from "@/components/public/analytics-tracker";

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
  
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    const isOwner = currentUser?.id === identity.user_id;
  
    const theme = identity.theme_config || { accentColor: "#7657F6", layout: "classic" };
  const isMinimal = theme.layout === "minimal";

  return (
    <div className={`min-h-screen ${isMinimal ? "bg-[#F9F9F8]" : "bg-[#F8F8F6]"}`}>
      <AnalyticsTracker
        identityId={identity.id}
        isOwner={isOwner}
        eventType="project_view"
      />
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

                {/* Gallery */}
                {project.gallery_urls && project.gallery_urls.length > 0 && (
          <div className="mb-12">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-4" style={{ color: theme.accentColor }}>
              Gallery
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {project.gallery_urls.map((url: string, idx: number) => (
                <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-[#EAEAEA]">
                  <img
                    src={url}
                    alt={`Gallery ${idx + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Case study sections */}
        {project.problem && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: theme.accentColor }}>
              Problem
            </h2>
            <p className="text-[#333] leading-relaxed whitespace-pre-wrap">{project.problem}</p>
          </div>
        )}

        {project.process && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: theme.accentColor }}>
              Process
            </h2>
            <p className="text-[#333] leading-relaxed whitespace-pre-wrap">{project.process}</p>
          </div>
        )}

        {project.solution && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: theme.accentColor }}>
              Solution
            </h2>
            <p className="text-[#333] leading-relaxed whitespace-pre-wrap">{project.solution}</p>
          </div>
        )}

        {project.results && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-3" style={{ color: theme.accentColor }}>
              Results
            </h2>
            <p className="text-[#333] leading-relaxed whitespace-pre-wrap">{project.results}</p>
          </div>
        )}

        {/* Detailed description (fallback if no structured sections) */}
        {project.detailed_description && !project.problem && !project.process && !project.solution && !project.results && (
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