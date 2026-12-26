"use client";

import { WebsiteDocument, SectionType } from "@/lib/website-document";

type PreviewProps = {
    identity: {
      full_name: string | null;
      professional_title: string | null;
      bio: string | null;
      location: string | null;
      profile_image_url: string | null;
      cover_image_url: string | null;
    };
    theme: {
      accentColor: string;
      layout: string;
      font: string;
      radius: string;
      bgStyle: string;
    };
    doc: WebsiteDocument;
    templateId?: string;
  };

  export function StudioPreview({ identity, theme, doc, templateId }: PreviewProps) {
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

  const getHeading = (type: SectionType, fallback: string) =>
    doc.sections.find((s) => s.type === type)?.content.heading || fallback;

  const getSubheading = (type: SectionType) =>
    doc.sections.find((s) => s.type === type)?.content.subheading || "";

  const visibleSections = doc.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

    return (
        <div
          data-template={templateId || "the-founder"}
          className={`w-full ${fontClass} ${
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
      {/* Cover */}
      <div
        className={`relative overflow-hidden ${
          isMinimal ? "h-32" : isEditorial ? "h-56" : isBold ? "h-40" : "h-48"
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
            className="w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Content */}
      <div
        className={`mx-auto px-4 relative z-10 pb-12 ${
          isMinimal ? "max-w-xl -mt-12" : "max-w-3xl -mt-16"
        }`}
      >
        <div
          className={`template-card ${
            isDarkLayout || isDarkBg
              ? "bg-[#191A20] text-[#F8F8F6]"
              : isEditorial
              ? "bg-[#FDFCF9]"
              : "bg-white"
          } ${isEditorial ? "p-8" : "p-6"} ${
            isEditorial || isDarkBg || isDarkLayout
              ? ""
              : isBold
              ? "border-2 border-[#171717]"
              : "border border-[#EAEAEA]"
          }`}
          style={{ borderRadius: isEditorial ? "0px" : theme.radius || "12px" }}
        >
          {/* Header */}
          <div
            className={`flex flex-col gap-4 mb-8 ${
              isMinimal || isEditorial
                ? "items-center text-center"
                : isBold
                ? "items-start"
                : "sm:flex-row items-start sm:items-end"
            }`}
          >
            <div
              className={`template-avatar w-20 h-20 border-[4px] border-white bg-[#F0ECFF] shadow-lg flex items-center justify-center text-3xl font-bold overflow-hidden shrink-0 ${
                isEditorial || isBold ? "rounded-none" : "rounded-full"
              }`}
              style={{ color: theme.accentColor }}
            >
              {identity.profile_image_url ? (
                <img
                  src={identity.profile_image_url}
                  alt={identity.full_name || ""}
                  className="w-full h-full object-cover"
                />
              ) : (
                identity.full_name?.charAt(0) || "?"
              )}
            </div>
            <div className="flex-1">
            <h1
                className={`template-name font-bold tracking-tight ${
                  isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                } ${isBold ? "text-3xl" : "text-2xl"}`}
              >
                {identity.full_name || "Your Name"}
              </h1>
              <p
                className={`text-base mt-1 font-medium ${
                  isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                }`}
              >
                {identity.professional_title || "Your Title"}
              </p>
            </div>
          </div>

          <div className={`template-divider h-px w-full mb-8 ${isDarkBg ? "bg-[#333]" : "bg-[#EAEAEA]"}`} />

          {/* Sections */}
          <div className="space-y-8">
            {visibleSections.map((section) => {
              if (section.type === "hero") return null;

              const styles = section.styles || {};
              const styleObj: React.CSSProperties = {};
              if (styles.backgroundColor && styles.backgroundColor !== "transparent") {
                styleObj.backgroundColor = styles.backgroundColor;
              }
              if (styles.paddingTop) styleObj.paddingTop = styles.paddingTop;
              if (styles.paddingBottom) styleObj.paddingBottom = styles.paddingBottom;

              const alignClass =
                styles.alignment === "center"
                  ? "text-center mx-auto"
                  : styles.alignment === "right"
                  ? "text-right ml-auto"
                  : "";

              if (section.type === "about") {
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("about", "About")}
                    </h2>
                    {getSubheading("about") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("about")}
                      </p>
                    )}
                    <p
                      className={`text-sm leading-relaxed whitespace-pre-wrap ${
                        isDarkBg ? "text-[#CCCCCC]" : "text-[#333]"
                      }`}
                    >
                      {identity.bio || "Your bio will appear here."}
                    </p>
                  </div>
                );
              }

              if (section.type === "portfolio") {
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("portfolio", "Selected Work")}
                    </h2>
                    {getSubheading("portfolio") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("portfolio")}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                      <div
                        className={`aspect-video rounded-lg border ${
                          isDarkBg ? "bg-[#101114] border-[#333]" : "bg-[#F8F8F6] border-[#EAEAEA]"
                        }`}
                      />
                      <div
                        className={`aspect-video rounded-lg border ${
                          isDarkBg ? "bg-[#101114] border-[#333]" : "bg-[#F8F8F6] border-[#EAEAEA]"
                        }`}
                      />
                    </div>
                    <p className="text-[10px] text-[#777777] italic">
                      Projects render in full view
                    </p>
                  </div>
                );
              }

              if (section.type === "skills") {
                const items = section.content.items || [];
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("skills", "Skills")}
                    </h2>
                    {getSubheading("skills") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("skills")}
                      </p>
                    )}
                    <div
                      className={`flex flex-wrap gap-2 ${
                        isMinimal ? "justify-center" : ""
                      }`}
                    >
                      {items.map((item, i) => (
                        <span
                          key={i}
                          className={`px-2 py-1 text-xs rounded-full border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333] text-[#CCCCCC]"
                              : "bg-[#F8F8F6] border-[#EAEAEA] text-[#333]"
                          }`}
                        >
                          {item.name || item.title || ""}
                        </span>
                      ))}
                      {items.length === 0 && (
                        <p className="text-xs text-[#777777] italic">No skills yet</p>
                      )}
                    </div>
                  </div>
                );
              }

              if (section.type === "services") {
                const items = section.content.items || [];
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("services", "Services")}
                    </h2>
                    {getSubheading("services") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("services")}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      {items.map((item, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-lg border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333]"
                              : "bg-[#F8F8F6] border-[#EAEAEA]"
                          }`}
                        >
                          <p
                            className={`text-xs font-semibold ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {item.title || "Service"}
                          </p>
                          <p
                            className={`text-[10px] mt-1 ${
                              isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                            }`}
                          >
                            {item.description || ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (section.type === "experience" || section.type === "education") {
                const items = section.content.items || [];
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading(
                        section.type,
                        section.type === "experience" ? "Experience" : "Education"
                      )}
                    </h2>
                    {getSubheading(section.type) && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading(section.type)}
                      </p>
                    )}
                    <div className="space-y-3">
                      {items.map((item, i) => (
                        <div
                          key={i}
                          className={`pb-3 border-b last:border-b-0 ${
                            isDarkBg ? "border-[#333]" : "border-[#EAEAEA]"
                          }`}
                        >
                          <p
                            className={`text-sm font-semibold ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {item.role || item.degree || "Title"}
                          </p>
                          <p
                            className="text-xs font-medium"
                            style={{ color: theme.accentColor }}
                          >
                            {item.company || item.institution || ""}
                          </p>
                          {item.description && (
                            <p
                              className={`text-xs mt-1 ${
                                isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                              }`}
                            >
                              {item.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (section.type === "testimonials") {
                const items = section.content.items || [];
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("testimonials", "Testimonials")}
                    </h2>
                    {getSubheading("testimonials") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("testimonials")}
                      </p>
                    )}
                    <div className="grid grid-cols-1 gap-2">
                      {items.map((item, i) => (
                        <blockquote
                          key={i}
                          className={`p-3 rounded-lg border ${
                            isDarkBg
                              ? "bg-[#101114] border-[#333]"
                              : "bg-[#F8F8F6] border-[#EAEAEA]"
                          }`}
                        >
                          <p
                            className={`text-xs italic ${
                              isDarkBg ? "text-[#CCCCCC]" : "text-[#333]"
                            }`}
                          >
                            &ldquo;{item.quote || ""}&rdquo;
                          </p>
                          <footer
                            className={`text-[10px] font-semibold mt-1 ${
                              isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                            }`}
                          >
                            {item.author || "Author"}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  </div>
                );
              }

              if (section.type === "achievements") {
                const items = section.content.items || [];
                return (
                  <div
                    key={section.id}
                    className={`space-y-2 rounded-2xl p-3 ${alignClass}`}
                    style={styleObj}
                  >
                    <h2
                      className="text-xs font-bold uppercase tracking-widest"
                      style={{ color: theme.accentColor }}
                    >
                      {getHeading("achievements", "Achievements")}
                    </h2>
                    {getSubheading("achievements") && (
                      <p
                        className={`text-sm font-medium ${
                          isDarkBg ? "text-[#CCCCCC]" : "text-[#555]"
                        }`}
                      >
                        {getSubheading("achievements")}
                      </p>
                    )}
                    <div className="space-y-2">
                      {items.map((item, i) => (
                        <div key={i} className="flex items-baseline gap-2">
                          <span
                            className="text-xs font-semibold"
                            style={{ color: theme.accentColor }}
                          >
                            {item.year || ""}
                          </span>
                          <div>
                            <p
                              className={`text-sm font-semibold ${
                                isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                              }`}
                            >
                              {item.title || "Achievement"}
                            </p>
                            {item.description && (
                              <p
                                className={`text-xs ${
                                  isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                                }`}
                              >
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (section.type === "contact") {
                return (
                  <div
                    key={section.id}
                    className={`rounded-2xl p-4 border ${
                      isDarkBg
                        ? "bg-[#101114] border-[#333]"
                        : "bg-[#FAFAF9] border-[#EAEAEA]"
                    } ${alignClass}`}
                    style={styleObj}
                  >
                    <h3
                      className={`text-sm font-semibold mb-2 ${
                        isDarkBg ? "text-[#F8F8F6]" : "text-[#171717]"
                      }`}
                    >
                      {getHeading("contact", "Get in touch")}
                    </h3>
                    {getSubheading("contact") && (
                      <p
                        className={`text-xs mb-2 ${
                          isDarkBg ? "text-[#AAAAAA]" : "text-[#777777]"
                        }`}
                      >
                        {getSubheading("contact")}
                      </p>
                    )}
                    <div
                      className={`h-8 rounded border ${
                        isDarkBg ? "border-[#333] bg-[#191A20]" : "border-[#EAEAEA] bg-white"
                      }`}
                    />
                    <div
                      className={`h-16 rounded border mt-2 ${
                        isDarkBg ? "border-[#333] bg-[#191A20]" : "border-[#EAEAEA] bg-white"
                      }`}
                    />
                    <p className="text-[10px] text-[#777777] italic mt-2">
                      Contact form renders in full view
                    </p>
                  </div>
                );
              }

              return null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}