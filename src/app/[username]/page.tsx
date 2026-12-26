import type { CSSProperties } from "react";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { MapPin, Mail } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/public/contact-form";
import { isSectionVisible } from "@/lib/section-visibility";
import { normalizeDocument, SectionType } from "@/lib/website-document";

export const dynamic = "force-dynamic";

export default async function PublicIdentityPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const reserved = [
    "login", "signup", "dashboard", "api", "_next", "onboarding", "auth",
    "verify-email", "forgot-password", "reset-password", "admin", "explore",
    "features", "templates", "pricing", "about", "blog", "contact", "card",
  ];
  if (reserved.includes(username)) {
    notFound();
  }

  const supabase = await createClient();

  const { data: { user: currentUser } } = await supabase.auth.getUser();

  const { data: identity } = await supabase
    .from("identities")
    .select("*")
    .eq("username", username)
    .single();

  if (!identity) {
    notFound();
  }

  const isOwner = currentUser?.id === identity.user_id;
  const isPublishedPublic = identity.is_published && identity.visibility === "public";

  if (!isPublishedPublic && !isOwner) {
    notFound();
  }

  // Track analytics ONLY for real visitor views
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

  const { data: projects } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("identity_id", identity.id)
    .eq("is_published", true)
    .order("created_at", { ascending: false });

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

  const showAbout = isSectionVisible(identity.website_document, "about");
  const showPortfolio = isSectionVisible(identity.website_document, "portfolio");
  const showContact = isSectionVisible(identity.website_document, "contact");
  const doc = normalizeDocument(identity.website_document);

  const getHeading = (type: SectionType, fallback: string) =>
    doc.sections.find((s) => s.type === type)?.content.heading || fallback;

  const getSubheading = (type: SectionType) =>
    doc.sections.find((s) => s.type === type)?.content.subheading || "";

  const getSectionStyles = (type: SectionType) => {
    const s = doc.sections.find((sec) => sec.type === type);
    return s?.styles || {};
  };

  const sectionStyle = (type: SectionType): CSSProperties => {
    const styles = getSectionStyles(type);
    const result: CSSProperties = {};
    if (styles.backgroundColor && styles.backgroundColor !== "transparent") {
      result.backgroundColor = styles.backgroundColor;
    }
    if (styles.paddingTop) result.paddingTop = styles.paddingTop;
    if (styles.paddingBottom) result.paddingBottom = styles.paddingBottom;
    return result;
  };

  const sectionAlignClass = (type: SectionType): string => {
    const styles = getSectionStyles(type);
    if (styles.alignment === "center") return "text-center mx-auto";
    if (styles.alignment === "right") return "text-right ml-auto";
    return "";
  };

  return (
    <div
      data-template={identity.template_id || "the-founder"}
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
      {isOwner && !identity.is_published && (
        <div className="bg-[#D99A35] text-white text-center text-sm py-2 font-medium relative z-50">
          You are viewing a draft — this page is not publicly visible.
        </div>
      )}

      {/* Cover Image / Header Background */}
      <div
        className={`relative overflow-hidden ${
          isMinimal ? "h-32" : isEditorial ? "h-80" : isBold ? "h-56" : "h-72"
        }`}
      >
        <div
          className={`absolute inset-0 ${
            isDarkLayout ? "bg-[#0A0A0C]" : isDarkBg ? "bg-[#191A20]" : "bg-[#101114]"
          }`}
        />
        {identity.cover_image_url && (
          <img
            src={identity.cover_image_url}
            alt="Cover"
            className={`w-full h-full object-cover ${isMinimal ? "opacity-20" : "opacity-40"}`}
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
          className={`template-card ${
            isDarkLayout || isDarkBg
              ? "bg-[#191A20] text-[#F8F8F6]"
              : isEditorial
              ? "bg-[#FDFCF9]"
              : "bg-white"
          } ${isEditorial ? "p-10 sm:p-16" : "p-8 sm:p-12"} ${
            isEditorial || isDarkBg || isDarkLayout
              ? ""
              : isBold
              ? "shadow-[0_20px_50px_-12px_rgba(118,87,246,0.15)] border-2 border-[#171717]"
              : "shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-[#EAEAEA]"
          }`}
          style={{ borderRadius: isEditorial ? "0px" : theme.radius || "12px" }}
        >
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
              className={`template-avatar w-32 h-32 sm:w-40 sm:h-40 border-[6px] border-white bg-[#F0ECFF] shadow-lg flex items-center justify-center text-6xl font-bold overflow-hidden shrink-0 ${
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
                className={`template-name font-bold tracking-tight ${
                  isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                } ${isBold ? "text-5xl sm:text-6xl" : "text-4xl sm:text-5xl"}`}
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
                className={`flex flex-wrap gap-4 mt-4 ${isMinimal ? "justify-center" : ""}`}
              >
                {identity.location && (
                  <span
                    className={`inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-full border ${
                      isDarkBg
                        ? "text-[#CCCCCC] bg-[#101114] border-[#333]"
                        : "text-[#555] bg-[#F8F8F6] border-[#EAEAEA]"
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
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
                    <Mail className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
                    Email
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className={`template-divider h-px w-full mb-12 ${isDarkBg ? "bg-[#333]" : "bg-[#EAEAEA]"}`} />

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
            {/* Left: Bio + Portfolio + all item-based sections */}
            <div
              className={`${
                isMinimal || isEditorial || isBold ? "" : "md:col-span-7"
              } space-y-12`}
            >
              {showAbout && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("about")}`}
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
                  {getSubheading("about") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("about")}
                    </p>
                  )}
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
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("portfolio")}`}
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
                  {getSubheading("portfolio") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("portfolio")}
                    </p>
                  )}
                  <div
                    className={`grid gap-6 ${
                      isMinimal ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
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

              {/* Skills */}
              {doc.sections.find((s) => s.type === "skills" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("skills")}`}
                  style={sectionStyle("skills")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("skills", "Skills")}
                  </h2>
                  {getSubheading("skills") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("skills")}
                    </p>
                  )}
                  <div className={`flex flex-wrap gap-2 ${isMinimal ? "justify-center" : ""}`}>
                    {(doc.sections.find((s) => s.type === "skills")?.content.items || []).map(
                      (item, idx) => (
                        <span
                          key={idx}
                          className={`px-3 py-1.5 text-sm rounded-full border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333] text-[#CCCCCC]"
                              : "bg-[#F8F8F6] border-[#EAEAEA] text-[#333]"
                          }`}
                        >
                          {item.name || item.title || ""}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Services */}
              {doc.sections.find((s) => s.type === "services" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("services")}`}
                  style={sectionStyle("services")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("services", "Services")}
                  </h2>
                  {getSubheading("services") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("services")}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(doc.sections.find((s) => s.type === "services")?.content.items || []).map(
                      (item, idx) => (
                        <div
                          key={idx}
                          className={`p-5 rounded-2xl border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333]"
                              : "bg-[#F8F8F6] border-[#EAEAEA]"
                          }`}
                        >
                          <h3
                            className={`font-semibold mb-1 ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {item.title || "Service"}
                          </h3>
                          <p
                            className={`text-sm ${
                              isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                            }`}
                          >
                            {item.description || ""}
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Experience */}
              {doc.sections.find((s) => s.type === "experience" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("experience")}`}
                  style={sectionStyle("experience")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("experience", "Experience")}
                  </h2>
                  {getSubheading("experience") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("experience")}
                    </p>
                  )}
                  <div className="space-y-6">
                    {(doc.sections.find((s) => s.type === "experience")?.content.items || []).map(
                      (item, idx) => (
                        <div
                          key={idx}
                          className={`pb-6 border-b last:border-b-0 ${
                            isDarkBg ? "border-[#333]" : "border-[#EAEAEA]"
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-4 flex-wrap">
                            <h3
                              className={`font-semibold ${
                                isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                              }`}
                            >
                              {item.role || "Role"}
                            </h3>
                            <span
                              className={`text-xs ${
                                isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                              }`}
                            >
                              {item.duration || ""}
                            </span>
                          </div>
                          <p
                            className="text-sm font-medium"
                            style={{ color: theme.accentColor }}
                          >
                            {item.company || ""}
                          </p>
                          {item.description && (
                            <p
                              className={`text-sm mt-2 ${
                                isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                              }`}
                            >
                              {item.description}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Education */}
              {doc.sections.find((s) => s.type === "education" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("education")}`}
                  style={sectionStyle("education")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("education", "Education")}
                  </h2>
                  {getSubheading("education") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("education")}
                    </p>
                  )}
                  <div className="space-y-6">
                    {(doc.sections.find((s) => s.type === "education")?.content.items || []).map(
                      (item, idx) => (
                        <div key={idx}>
                          <div className="flex items-baseline justify-between gap-4 flex-wrap">
                            <h3
                              className={`font-semibold ${
                                isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                              }`}
                            >
                              {item.degree || "Degree"}
                            </h3>
                            <span
                              className={`text-xs ${
                                isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                              }`}
                            >
                              {item.year || ""}
                            </span>
                          </div>
                          <p
                            className="text-sm font-medium"
                            style={{ color: theme.accentColor }}
                          >
                            {item.institution || ""}
                          </p>
                          {item.description && (
                            <p
                              className={`text-sm mt-2 ${
                                isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                              }`}
                            >
                              {item.description}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Testimonials */}
              {doc.sections.find((s) => s.type === "testimonials" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("testimonials")}`}
                  style={sectionStyle("testimonials")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("testimonials", "Testimonials")}
                  </h2>
                  {getSubheading("testimonials") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("testimonials")}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(doc.sections.find((s) => s.type === "testimonials")?.content.items || []).map(
                      (item, idx) => (
                        <blockquote
                          key={idx}
                          className={`p-5 rounded-2xl border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333]"
                              : "bg-[#F8F8F6] border-[#EAEAEA]"
                          }`}
                        >
                          <p
                            className={`text-sm italic mb-3 ${
                              isDarkBg ? "text-[#CCCCCC]" : "text-[#333]"
                            }`}
                          >
                            &ldquo;{item.quote || ""}&rdquo;
                          </p>
                          <footer
                            className={`text-xs font-semibold ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {item.author || "Author"}
                            {item.role && (
                              <span
                                className={`font-normal ${
                                  isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                                }`}
                              >
                                {" "}
                                · {item.role}
                              </span>
                            )}
                          </footer>
                        </blockquote>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Achievements */}
              {doc.sections.find((s) => s.type === "achievements" && s.visible) && (
                <div
                  className={`template-section space-y-6 rounded-2xl p-4 ${sectionAlignClass("achievements")}`}
                  style={sectionStyle("achievements")}
                >
                  <h2
                    className={`text-xs font-bold uppercase tracking-widest ${
                      isMinimal ? "text-center" : ""
                    }`}
                    style={{ color: theme.accentColor }}
                  >
                    {getHeading("achievements", "Achievements")}
                  </h2>
                  {getSubheading("achievements") && (
                    <p className={`text-lg font-medium ${isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"} ${isMinimal ? "text-center" : ""}`}>
                      {getSubheading("achievements")}
                    </p>
                  )}
                  <div className="space-y-4">
                    {(doc.sections.find((s) => s.type === "achievements")?.content.items || []).map(
                      (item, idx) => (
                        <div
                          key={idx}
                          className={`flex items-baseline gap-4 pb-4 border-b last:border-b-0 ${
                            isDarkBg ? "border-[#333]" : "border-[#EAEAEA]"
                          }`}
                        >
                          <span
                            className="text-xs font-semibold"
                            style={{ color: theme.accentColor }}
                          >
                            {item.year || ""}
                          </span>
                          <div className="flex-1">
                            <h3
                              className={`font-semibold ${
                                isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                              }`}
                            >
                              {item.title || "Achievement"}
                            </h3>
                            {item.description && (
                              <p
                                className={`text-sm mt-1 ${
                                  isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                                }`}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      )
                    )}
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
                  {getSubheading("contact") && (
                    <p className={`text-sm mb-3 ${isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"}`}>
                      {getSubheading("contact")}
                    </p>
                  )}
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