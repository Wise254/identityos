import type { CSSProperties } from "react";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { MapPin, Mail } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/public/contact-form";
import { isSectionVisible } from "@/lib/section-visibility";
import { normalizeDocument } from "@/lib/website-document";

export const dynamic = "force-dynamic";

export default async function PublicIdentityPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const reserved = ["login", "signup", "dashboard", "api", "_next", "onboarding", "auth", "verify-email", "forgot-password", "reset-password", "admin", "explore", "features", "templates", "pricing", "about", "blog", "contact", "card"];
  if (reserved.includes(username)) {
    notFound();
  }

  const supabase = await createClient();

  // Get current user (may be null for anonymous visitors)
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  // Fetch the identity (no published filter yet — owners can preview drafts)
  const { data: identity } = await supabase
    .from("identities")
    .select("*")
    .eq("username", username)
    .single();

  if (!identity) {
    notFound();
  }

  // Access rules
  const isOwner = currentUser?.id === identity.user_id;
  const isPublishedPublic =
    identity.is_published && identity.visibility === "public";

  if (!isPublishedPublic && !isOwner) {
    notFound();
  }

  // Track analytics ONLY for real visitor views (not owner previews)
  if (!isOwner) {
    const headersList = await headers();
    const userAgent = headersList.get("user-agent") || "";

    let deviceType = "desktop";
    if (/mobile/i.test(userAgent)) deviceType = "mobile";
    else if (/tablet|ipad/i.test(userAgent)) deviceType = "tablet";

    supabase
      .from("analytics_events")
      .insert({
        identity_id: identity.id,
        event_type: "page_view",
        path: `/${username}`,
        device_type: deviceType,
      })
      .then(({ error }) => {
        if (error) console.error("Analytics insert error:", error);
      });
  }

  // Fetch projects
  const { data: projects } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("identity_id", identity.id)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  // Theme config
  const theme = identity.theme_config || {
    accentColor: "#7657F6",
    layout: "classic",
    font: "sans",
    radius: "12px",
    bgStyle: "plain",
  };
  const layout = theme.layout || "classic";
  const isMinimal = layout === "minimal";
  const isEditorial = layout === "editorial";
  const isDarkLayout = layout === "dark";
  const isBold = layout === "bold";

  const isSerif = theme.font === "serif";
  const isMono = theme.font === "mono";
  const isDarkBg = theme.bgStyle === "dark" || isDarkLayout;
  const isPaper = theme.bgStyle === "paper";
  const fontClass = isSerif ? "font-serif" : isMono ? "font-mono" : "font-sans";

  // Section visibility + content
  const showAbout = isSectionVisible(identity.website_document, "about");
  const showPortfolio = isSectionVisible(identity.website_document, "portfolio");
  const showContact = isSectionVisible(identity.website_document, "contact");
  const doc = normalizeDocument(identity.website_document);
  const getHeading = (
    type: "about" | "portfolio" | "contact",
    fallback: string
  ) => doc.sections.find((s) => s.type === type)?.content.heading || fallback;

  const getSectionStyles = (type: "about" | "portfolio" | "contact") => {
    const s = doc.sections.find((sec) => sec.type === type);
    return s?.styles || {};
  };

  const sectionStyle = (
    type: "about" | "portfolio" | "contact"
  ): React.CSSProperties => {
    const styles = getSectionStyles(type);
    const result: React.CSSProperties = {};
    if (styles.backgroundColor && styles.backgroundColor !== "transparent") {
      result.backgroundColor = styles.backgroundColor;
    }
    if (styles.paddingTop) result.paddingTop = styles.paddingTop;
    if (styles.paddingBottom) result.paddingBottom = styles.paddingBottom;
    return result;
  };

  const sectionAlignClass = (
    type: "about" | "portfolio" | "contact"
  ): string => {
    const styles = getSectionStyles(type);
    if (styles.alignment === "center") return "text-center mx-auto";
    if (styles.alignment === "right") return "text-right ml-auto";
    return "";
  };

  return (
    <div
      className={`min-h-screen ${fontClass} ${
        isDarkLayout
          ? "bg-[#0A0A0C] text-[#F8F8F6]"
          : isDarkBg
          ? "bg-[#101114] text-[#F8F8F6]"
          : isPaper
          ? "bg-[#F4F1EC]"
          : isMinimal
          ? "bg-[#F9F9F8]"
          : "bg-[#F8F8F6]"
      }`}
    >
      {/* Preview banner (only when viewing as owner with unpublished) */}
      {isOwner && !identity.is_published && (
        <div className="bg-[#D99A35] text-white text-center text-sm py-2 font-medium relative z-50">
          You are viewing a draft — this page is not publicly visible.
        </div>
      )}

      {/* Cover Image / Header Background */}
      <div
        className={`relative overflow-hidden ${
          isMinimal
            ? "h-32"
            : isEditorial
            ? "h-80"
            : isBold
            ? "h-56"
            : "h-72"
        }`}
      >
        <div
          className={`absolute inset-0 ${
            isDarkLayout
              ? "bg-[#0A0A0C]"
              : isDarkBg
              ? "bg-[#191A20]"
              : "bg-[#101114]"
          }`}
        />
        {identity.cover_image_url && (
          <img
            src={identity.cover_image_url}
            alt="Cover"
            className={`w-full h-full object-cover ${
              isMinimal ? "opacity-20" : "opacity-40"
            }`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Main Content */}
      <div
        className={`mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pb-24 ${
          isMinimal
            ? "max-w-2xl -mt-16"
            : isEditorial
            ? "max-w-3xl -mt-24"
            : isBold
            ? "max-w-6xl -mt-20"
            : "max-w-5xl -mt-32"
        }`}
      >
        <div
          className={`${
            isDarkLayout
              ? "bg-[#191A20] text-[#F8F8F6]"
              : isDarkBg
              ? "bg-[#191A20] text-[#F8F8F6]"
              : isEditorial
              ? "bg-[#FDFCF9]"
              : "bg-white"
          } ${
            isEditorial ? "p-10 sm:p-16" : "p-8 sm:p-12"
          } ${
            isEditorial || isDarkBg || isDarkLayout
              ? ""
              : isBold
              ? "shadow-[0_20px_50px_-12px_rgba(118,87,246,0.15)] border-2 border-[#171717]"
              : "shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-[#EAEAEA]"
          }`}
          style={{ borderRadius: isEditorial ? "0px" : theme.radius || "12px" }}
        >
          {/* Accent bar for bold layout */}
          {isBold && (
            <div
              className="h-1.5 w-24 mb-8 rounded-full"
              style={{ backgroundColor: theme.accentColor }}
            />
          )}

          {/* Header */}
          <div
            className={`flex flex-col gap-6 mb-12 ${
              isMinimal
                ? "items-center text-center -mt-16"
                : isEditorial
                ? "items-center text-center -mt-32"
                : isBold
                ? "items-start -mt-16"
                : "sm:flex-row items-start sm:items-end -mt-24 sm:-mt-28"
            }`}
          >
            <div
              className={`w-32 h-32 sm:w-40 sm:h-40 border-[6px] border-white bg-[#F0ECFF] shadow-lg flex items-center justify-center text-6xl font-bold overflow-hidden shrink-0 ${
                isEditorial || isBold ? "rounded-none" : "rounded-full"
              }`}
              style={{ color: theme.accentColor }}
            >
              {identity.profile_image_url ? (
                <img
                  src={identity.profile_image_url}
                  alt={identity.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                identity.full_name?.charAt(0) || "?"
              )}
            </div>

            <div className="flex-1 pb-2">
            <h1
                className={`font-bold ${
                  isEditorial ? "font-serif" : ""
                } ${
                  isBold
                    ? "tracking-tight"
                    : isEditorial
                    ? "tracking-tight"
                    : "tracking-tight"
                } ${
                  isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                } ${
                  isBold
                    ? "text-5xl sm:text-6xl"
                    : isEditorial
                    ? "text-5xl sm:text-6xl"
                    : "text-4xl sm:text-5xl"
                }`}
              >
                {identity.full_name}
              </h1>
              <p
                className={`text-xl mt-2 font-medium tracking-tight ${
                  isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                }`}
              >
                {identity.professional_title}
              </p>

              <div
                className={`flex flex-wrap gap-4 mt-4 ${
                  isMinimal ? "justify-center" : ""
                }`}
              >
                {identity.location && (
                  <span
                    className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border ${
                      isDarkBg
                        ? "text-[#CCCCCC] bg-[#101114] border-[#333]"
                        : "text-[#555] bg-[#F8F8F6] border-[#EAEAEA]"
                    }`}
                  >
                    <MapPin
                      className="w-3.5 h-3.5"
                      style={{ color: theme.accentColor }}
                    />
                    {identity.location}
                  </span>
                )}
                {identity.contact_email && (
                  <a
                    href={`mailto:${identity.contact_email}`}
                    className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border transition-colors ${
                      isDarkBg
                        ? "text-[#CCCCCC] bg-[#101114] border-[#333] hover:border-[#555]"
                        : "text-[#555] bg-[#F8F8F6] border-[#EAEAEA] hover:bg-white hover:border-[#D0D0D0]"
                    }`}
                  >
                    <Mail
                      className="w-3.5 h-3.5"
                      style={{ color: theme.accentColor }}
                    />
                    Email
                  </a>
                )}
              </div>
            </div>
          </div>

          <div
            className={`h-px w-full mb-12 ${
              isDarkBg ? "bg-[#333]" : "bg-[#EAEAEA]"
            }`}
          />

          {/* Content Grid */}
          <div
            className={`grid grid-cols-1 gap-12 ${
              isMinimal
                ? ""
                : isEditorial
                ? ""
                : isBold
                ? "md:grid-cols-2"
                : "md:grid-cols-12"
            }`}
          >
            {/* Left: Bio + Portfolio */}
            <div
              className={`${
                isMinimal || isEditorial || isBold ? "" : "md:col-span-7"
              } space-y-12`}
            >
              {showAbout && (
                <div
                  className={`space-y-6 rounded-2xl p-4 ${sectionAlignClass("about")}`}
                  style={sectionStyle("about")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("about", "About")}
                  </h2>
                  <div
                    className={`prose prose-lg leading-relaxed ${
                      isDarkBg ? "text-[#CCCCCC]" : "text-[#333]"
                    } ${isMinimal ? "text-center mx-auto" : ""}`}
                  >
                    <p className="whitespace-pre-wrap">
                      {identity.bio || "No bio added yet."}
                    </p>
                  </div>
                </div>
              )}

              {showPortfolio && projects && projects.length > 0 && (
                <div
                  className={`space-y-6 rounded-2xl p-4 ${sectionAlignClass("portfolio")}`}
                  style={sectionStyle("portfolio")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("portfolio", "Selected Work")}
                  </h2>
                  <div
                    className={`grid gap-6 ${
                      isMinimal
                        ? "grid-cols-1"
                        : "grid-cols-1 sm:grid-cols-2"
                    }`}
                  >
                    {projects.map((project) => (
                      <Link
                        key={project.id}
                        href={`/${username}/projects/${project.slug}`}
                        className="group cursor-pointer block"
                      >
                        <div
                          className={`aspect-video rounded-2xl overflow-hidden border mb-4 relative ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333]"
                              : "bg-[#F8F8F6] border-[#EAEAEA]"
                          }`}
                        >
                          {project.featured_image_url ? (
                            <img
                              src={project.featured_image_url}
                              alt={project.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div
                              className={`w-full h-full flex items-center justify-center text-sm ${
                                isDarkBg ? "text-[#555]" : "text-[#D0D0D0]"
                              }`}
                            >
                              No Image
                            </div>
                          )}
                        </div>
                        <div>
                          <p
                            className="text-xs font-semibold mb-1"
                            style={{ color: theme.accentColor }}
                          >
                            {project.category || "Project"}
                          </p>
                          <h3
                            className={`text-lg font-semibold group-hover:underline ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {project.title}
                          </h3>
                          <p
                            className={`text-sm mt-1 line-clamp-2 ${
                              isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                            }`}
                          >
                            {project.short_description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Contact */}
            {showContact && (
              <div
                className={`${
                  isMinimal || isEditorial
                    ? "mt-8"
                    : isBold
                    ? "md:col-span-1"
                    : "md:col-span-5"
                } space-y-8`}
              >
                <div
                  className={`rounded-2xl p-6 border ${
                    isDarkBg
                      ? "bg-[#101114] border-[#333]"
                      : "bg-[#FAFAF9] border-[#EAEAEA]"
                  } ${isMinimal ? "max-w-lg mx-auto" : ""}`}
                  style={sectionStyle("contact")}
                >
                  <h3
                    className={`text-sm font-semibold mb-4 ${
                      isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                    }`}
                  >
                    {getHeading("contact", "Get in touch")}
                  </h3>
                  <ContactForm identityId={identity.id} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}