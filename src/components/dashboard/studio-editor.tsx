"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { normalizeDocument, WebsiteDocument, SectionType } from "@/lib/website-document";
import { TEMPLATES, TEMPLATE_CATEGORIES, getTemplate } from "@/lib/templates";

type StudioIdentity = {
  id: string;
  full_name: string | null;
  username: string;
  professional_title: string | null;
  bio: string | null;
  theme_config: {
    accentColor?: string;
    layout?: string;
    font?: string;
    radius?: string;
    bgStyle?: string;
  } | null;
  website_document?: WebsiteDocument | null;
  template_id?: string | null;
};

export function StudioEditor({ identity }: { identity: StudioIdentity }) {
  const initialConfig = identity.theme_config || {
    accentColor: "#7657F6",
    layout: "classic",
    font: "sans",
    radius: "12px",
    bgStyle: "plain",
  };

  const [accentColor, setAccentColor] = useState(initialConfig.accentColor || "#7657F6");
  const [layout, setLayout] = useState(initialConfig.layout || "classic");
  const [font, setFont] = useState(initialConfig.font || "sans");
  const [radius, setRadius] = useState(initialConfig.radius || "12px");
  const [bgStyle, setBgStyle] = useState(initialConfig.bgStyle || "plain");
  const [templateId, setTemplateId] = useState<string>(identity.template_id || "the-founder");
  const [websiteDocument, setWebsiteDocument] = useState<WebsiteDocument>(
    normalizeDocument(identity.website_document)
  );
  const [isSaving, setIsSaving] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewKey, setPreviewKey] = useState(0);
  const [selectedSection, setSelectedSection] = useState<SectionType | null>(null);

  const supabase = createClient();

  const toggleSectionVisibility = (type: SectionType) => {
    setWebsiteDocument((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type ? { ...s, visible: !s.visible } : s
      ),
    }));
  };

  const updateSectionContent = (
    type: SectionType,
    field: "heading" | "subheading" | "body" | "ctaText" | "ctaLink",
    value: string
  ) => {
    setWebsiteDocument((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type
          ? { ...s, content: { ...s.content, [field]: value } }
          : s
      ),
    }));
  };

  const updateSectionStyle = (
    type: SectionType,
    field: "alignment" | "backgroundColor" | "textColor" | "paddingTop" | "paddingBottom",
    value: string
  ) => {
    setWebsiteDocument((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type
          ? { ...s, styles: { ...s.styles, [field]: value } }
          : s
      ),
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await supabase
      .from("identities")
      .update({
        theme_config: { accentColor, layout, font, radius, bgStyle },
        website_document: websiteDocument,
        template_id: templateId,
      })
      .eq("id", identity.id);

    setIsSaving(false);

    if (error) {
      alert("Error saving: " + error.message);
    } else {
      // Refresh the iframe to reflect the saved changes
      setPreviewKey((k) => k + 1);
    }
  };


  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Panel - Settings */}
      <div className="w-80 border-r border-[#EAEAEA] bg-white overflow-y-auto p-6 space-y-8">

        {/* TEMPLATES */}
        <div>
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-2">
            Template
          </h3>
          <p className="text-xs text-[#777777] mb-4">
            Pick a starting design. You can still customize colors below.
          </p>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {TEMPLATES.map((template) => {
              const isActive = templateId === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => {
                    setTemplateId(template.id);
                    setAccentColor(template.theme.accentColor);
                    setLayout(template.theme.layout);
                    setFont(template.theme.font);
                    setRadius(template.theme.radius);
                    setBgStyle(template.theme.bgStyle);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isActive
                      ? "border-[#7657F6] bg-[#F0ECFF]"
                      : "border-[#EAEAEA] hover:border-[#D0D0D0]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-md shrink-0 flex items-center justify-center text-xs font-bold border border-[#EAEAEA]"
                      style={{
                        backgroundColor: template.preview.bg,
                        color: template.preview.accent,
                      }}
                    >
                      Aa
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#171717] truncate">
                        {template.name}
                      </p>
                      <p className="text-[10px] text-[#777777] uppercase tracking-wide">
                        {template.category}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* DESIGN */}
        <div>
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-4">
            Design
          </h3>

          <div className="space-y-6">
            {/* Layout Picker */}
            <div className="space-y-3">
              <Label>Page Layout</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLayout("classic")}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "classic"
                      ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                      : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Classic
                </button>
                <button
                  onClick={() => setLayout("minimal")}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "minimal"
                      ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                      : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Minimal
                </button>
              </div>
            </div>

            {/* Typography */}
            <div className="space-y-3">
              <Label>Typography</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "sans", label: "Sans" },
                  { value: "serif", label: "Serif" },
                  { value: "mono", label: "Mono" },
                ].map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setFont(f.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      font === f.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Background style */}
            <div className="space-y-3">
              <Label>Background</Label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { value: "plain", label: "Plain" },
                  { value: "paper", label: "Paper" },
                  { value: "soft", label: "Soft" },
                  { value: "dark", label: "Dark" },
                ].map((b) => (
                  <button
                    key={b.value}
                    onClick={() => setBgStyle(b.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      bgStyle === b.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Corner radius */}
            <div className="space-y-3">
              <Label>Corner Style</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "0px", label: "Sharp" },
                  { value: "8px", label: "Soft" },
                  { value: "24px", label: "Round" },
                ].map((r) => (
                  <button
                    key={r.value}
                    onClick={() => setRadius(r.value)}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      radius === r.value
                        ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                        : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Picker */}
            <div className="space-y-3">
              <Label>Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {["#7657F6", "#101114", "#16865B", "#D94B55", "#D99A35"].map((color) => (
                  <button
                    key={color}
                    onClick={() => setAccentColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                      accentColor === color ? "border-[#171717] scale-110" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTIONS */}
        <div className="pt-6 border-t border-[#EAEAEA]">
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-2">
            Sections
          </h3>
          <p className="text-xs text-[#777777] mb-4">
            Toggle visibility and edit the content of each section.
          </p>
          <div className="space-y-2">
            {websiteDocument.sections.map((section) => (
              <details
              key={section.id}
              className={`bg-[#F8F8F6] rounded-lg overflow-hidden border ${
                selectedSection === section.type ? "border-[#7657F6]" : "border-transparent"
              }`}
            >
                <summary
                  className="flex items-center justify-between p-3 cursor-pointer list-none"
                  onClick={() => setSelectedSection(section.type)}
                >
                  <span className="text-sm font-medium text-[#171717] capitalize">
                    {section.type}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        toggleSectionVisibility(section.type);
                      }}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                        section.visible ? "bg-[#16865B]" : "bg-gray-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          section.visible ? "translate-x-[18px]" : "translate-x-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                </summary>
                <div className="px-3 pb-3 space-y-2">
                  <div>
                    <label className="text-xs text-[#777777]">Heading</label>
                    <input
                      type="text"
                      value={section.content.heading || ""}
                      onChange={(e) =>
                        updateSectionContent(section.type, "heading", e.target.value)
                      }
                      placeholder={
                        section.type === "about"
                          ? "About"
                          : section.type === "portfolio"
                          ? "Selected Work"
                          : section.type === "contact"
                          ? "Get in touch"
                          : "Heading"
                      }
                      className="w-full mt-1 px-2 py-1.5 text-sm rounded-md border border-[#EAEAEA] bg-white focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#777777]">Subheading</label>
                    <input
                      type="text"
                      value={section.content.subheading || ""}
                      onChange={(e) =>
                        updateSectionContent(section.type, "subheading", e.target.value)
                      }
                      placeholder="Optional"
                      className="w-full mt-1 px-2 py-1.5 text-sm rounded-md border border-[#EAEAEA] bg-white focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
                    />
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* SAVE */}
        <div className="pt-6 border-t border-[#EAEAEA]">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-[#171717] hover:bg-[#333] text-white"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Right Panel - Properties for selected section */}
      <div className="w-80 border-l border-[#EAEAEA] bg-white overflow-y-auto p-6 space-y-6 hidden lg:block">
        <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider">
          Properties
        </h3>
        {!selectedSection ? (
          <p className="text-sm text-[#777777]">
            Select a section from the left panel to edit its properties.
          </p>
        ) : (
          (() => {
            const section = websiteDocument.sections.find(
              (s) => s.type === selectedSection
            );
            if (!section) return null;
            return (
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-[#777777] uppercase tracking-wide mb-1">
                    Editing
                  </p>
                  <p className="text-sm font-semibold text-[#171717] capitalize">
                    {section.type}
                  </p>
                </div>

                {/* Alignment */}
                <div className="space-y-2">
                  <Label className="text-xs">Text Alignment</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["left", "center", "right"] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() =>
                          updateSectionStyle(section.type, "alignment", a)
                        }
                        className={`p-2 border rounded-lg text-xs font-medium capitalize ${
                          section.styles.alignment === a
                            ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                            : "border-[#EAEAEA] text-[#777777]"
                        }`}
                      >
                        {a}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background color */}
                <div className="space-y-2">
                  <Label className="text-xs">Background Color</Label>
                  <div className="flex flex-wrap gap-2">
                    {["transparent", "#FFFFFF", "#F8F8F6", "#F0ECFF", "#101114"].map(
                      (color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() =>
                            updateSectionStyle(section.type, "backgroundColor", color)
                          }
                          className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                            section.styles.backgroundColor === color
                              ? "border-[#171717] scale-110"
                              : "border-[#EAEAEA]"
                          }`}
                          style={{
                            backgroundColor: color === "transparent" ? "#fff" : color,
                          }}
                          title={color}
                        />
                      )
                    )}
                  </div>
                </div>

                {/* Padding */}
                <div className="space-y-2">
                  <Label className="text-xs">Padding Top</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: "24px", label: "S" },
                      { value: "48px", label: "M" },
                      { value: "72px", label: "L" },
                    ].map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() =>
                          updateSectionStyle(section.type, "paddingTop", p.value)
                        }
                        className={`p-2 border rounded-lg text-xs font-medium ${
                          section.styles.paddingTop === p.value
                            ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                            : "border-[#EAEAEA] text-[#777777]"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-[#777777] italic">
                  Note: Style controls are saved with the document but are currently only applied where the public page supports them.
                </p>
              </div>
            );
          })()
        )}
      </div>

      {/* Center Panel - Live Preview */}
      <div className="flex-1 flex flex-col overflow-hidden bg-[#F8F8F6]">
        {/* Device toolbar */}
        <div className="h-12 border-b border-[#EAEAEA] bg-white flex items-center justify-center gap-2 shrink-0">
          {(["desktop", "tablet", "mobile"] as const).map((device) => (
            <button
              key={device}
              onClick={() => setPreviewDevice(device)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                previewDevice === device
                  ? "bg-[#F0ECFF] text-[#7657F6]"
                  : "text-[#777777] hover:bg-[#F8F8F6]"
              }`}
            >
              {device}
            </button>
          ))}
          <span className="text-[10px] text-[#777777] ml-4">
            Live preview — save to refresh
          </span>
        </div>

        {/* Preview canvas */}
        <div className="flex-1 overflow-auto flex items-start justify-center p-6">
          <div
            className="bg-white shadow-2xl overflow-hidden transition-all duration-300"
            style={{
              width:
                previewDevice === "mobile"
                  ? "375px"
                  : previewDevice === "tablet"
                  ? "768px"
                  : "100%",
              height: "100%",
              minHeight: "600px",
              borderRadius: "12px",
            }}
          >
            <iframe
              key={previewKey}
              src={`/${identity.username}?preview=1`}
              className="w-full h-full border-0"
              title="Live Preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
}