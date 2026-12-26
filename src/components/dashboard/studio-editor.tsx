"use client";

import { useState, useEffect, useRef } from "react";
import { saveStudio } from "@/app/actions/studio";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  normalizeDocument,
  WebsiteDocument,
  SectionType,
  SECTION_LIBRARY,
  createSection,
} from "@/lib/website-document";
import { TEMPLATES } from "@/lib/templates";
import { StudioPreview } from "@/components/dashboard/studio-preview";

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
  const [selectedSection, setSelectedSection] = useState<SectionType | null>(null);

  // History stack
  const [history, setHistory] = useState<WebsiteDocument[]>([
    normalizeDocument(identity.website_document),
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isUndoRedoRef = useRef(false);

  // Autosave status
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // ───────────────────────────────────────
  // DOCUMENT UPDATE HELPER
  // Every change to the document goes through this — pushes history + marks unsaved
  // ───────────────────────────────────────

  const updateDoc = (updater: (doc: WebsiteDocument) => WebsiteDocument) => {
    setWebsiteDocument((prev) => {
      const next = updater(prev);
      setHistory((h) => {
        const truncated = h.slice(0, historyIndex + 1);
        return [...truncated, next];
      });
      setHistoryIndex((i) => i + 1);
      setHasUnsavedChanges(true);
      setSaveStatus("idle");
      return next;
    });
  };

  // Mark theme changes as unsaved
  const markThemeChange = () => {
    setHasUnsavedChanges(true);
    setSaveStatus("idle");
  };

  // ───────────────────────────────────────
  // UNDO / REDO
  // ───────────────────────────────────────

  const undo = () => {
    if (historyIndex > 0) {
      isUndoRedoRef.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setWebsiteDocument(history[newIndex]);
      setHasUnsavedChanges(true);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      isUndoRedoRef.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setWebsiteDocument(history[newIndex]);
      setHasUnsavedChanges(true);
    }
  };

  // ───────────────────────────────────────
  // AUTOSAVE — only runs the async save, no setState in the effect body
  // ───────────────────────────────────────

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const timer = setTimeout(async () => {
      setSaveStatus("saving");
      const result = await saveStudio({
        id: identity.id,
        template_id: templateId,
        theme_config: { accentColor, layout, font, radius, bgStyle },
        website_document: websiteDocument,
      });

      if (!result.success) {
        setSaveStatus("error");
      } else {
        setSaveStatus("saved");
        setHasUnsavedChanges(false);
        setTimeout(() => setSaveStatus("idle"), 2000);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [hasUnsavedChanges, accentColor, layout, font, radius, bgStyle, templateId, websiteDocument, identity.id]);

  // ───────────────────────────────────────
  // SECTION HANDLERS — all use updateDoc
  // ───────────────────────────────────────

  const toggleSectionVisibility = (type: SectionType) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type ? { ...s, visible: !s.visible } : s
      ),
    }));
  };

  const addSection = (type: SectionType) => {
    updateDoc((doc) => {
      const existing = doc.sections.find((s) => s.type === type);
      if (existing) {
        return {
          ...doc,
          sections: doc.sections.map((s) =>
            s.type === type ? { ...s, visible: true } : s
          ),
        };
      }
      const newSection = createSection(type);
      newSection.order = doc.sections.length;
      return { ...doc, sections: [...doc.sections, newSection] };
    });
  };

  const deleteSection = (sectionId: string) => {
    updateDoc((doc) => {
      const remaining = doc.sections
        .filter((s) => s.id !== sectionId)
        .map((s, i) => ({ ...s, order: i }));
      return { ...doc, sections: remaining };
    });
  };

  const duplicateSection = (sectionId: string) => {
    updateDoc((doc) => {
      const original = doc.sections.find((s) => s.id === sectionId);
      if (!original) return doc;
      const copy = {
        ...original,
        id: `${original.type}-${Math.random().toString(36).substring(2, 10)}`,
        order: doc.sections.length,
      };
      return { ...doc, sections: [...doc.sections, copy] };
    });
  };

  const moveSection = (sectionId: string, direction: "up" | "down") => {
    updateDoc((doc) => {
      const sorted = [...doc.sections].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((s) => s.id === sectionId);
      if (index === -1) return doc;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return doc;
      const reordered = [...sorted];
      [reordered[index], reordered[targetIndex]] = [
        reordered[targetIndex],
        reordered[index],
      ];
      return {
        ...doc,
        sections: reordered.map((s, i) => ({ ...s, order: i })),
      };
    });
  };

  const restoreSectionDefaults = (sectionId: string) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) => {
        if (s.id !== sectionId) return s;
        const entry = SECTION_LIBRARY.find((e) => e.type === s.type);
        return {
          ...s,
          content: {
            heading: entry?.defaultHeading || "",
            items: entry?.defaultItems
              ? JSON.parse(JSON.stringify(entry.defaultItems))
              : undefined,
          },
          styles: {},
        };
      }),
    }));
  };

  const addSectionItem = (type: SectionType) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) => {
        if (s.type !== type) return s;
        const items = s.content.items || [];
        const defaults = SECTION_LIBRARY.find((e) => e.type === type)?.defaultItems || [{}];
        return {
          ...s,
          content: { ...s.content, items: [...items, { ...defaults[0] }] },
        };
      }),
    }));
  };

  const updateSectionItem = (type: SectionType, index: number, field: string, value: string) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) => {
        if (s.type !== type) return s;
        const items = [...(s.content.items || [])];
        items[index] = { ...items[index], [field]: value };
        return { ...s, content: { ...s.content, items } };
      }),
    }));
  };

  const removeSectionItem = (type: SectionType, index: number) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) => {
        if (s.type !== type) return s;
        const items = (s.content.items || []).filter((_, i) => i !== index);
        return { ...s, content: { ...s.content, items } };
      }),
    }));
  };

  const updateSectionContent = (
    type: SectionType,
    field: "heading" | "subheading" | "body" | "ctaText" | "ctaLink",
    value: string
  ) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type ? { ...s, content: { ...s.content, [field]: value } } : s
      ),
    }));
  };

  const updateSectionStyle = (
    type: SectionType,
    field: "alignment" | "backgroundColor" | "textColor" | "paddingTop" | "paddingBottom",
    value: string
  ) => {
    updateDoc((doc) => ({
      ...doc,
      sections: doc.sections.map((s) =>
        s.type === type ? { ...s, styles: { ...s.styles, [field]: value } } : s
      ),
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const result = await saveStudio({
      id: identity.id,
      template_id: templateId,
      theme_config: { accentColor, layout, font, radius, bgStyle },
      website_document: websiteDocument,
    });
    setIsSaving(false);

    if (!result.success) {
      alert("Error saving: " + result.error);
    } else {
      setSaveStatus("saved");
      setHasUnsavedChanges(false);
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  // ───────────────────────────────────────
  // RENDER (unchanged from previous — theme + section + preview)
  // ───────────────────────────────────────

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Panel - Settings */}
      <div className="w-80 border-r border-[#EAEAEA] bg-white overflow-y-auto p-6 space-y-8">

        {/* TEMPLATES */}
        <div>
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-2">Template</h3>
          <p className="text-xs text-[#777777] mb-4">Pick a starting design. You can still customize colors below.</p>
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
                    markThemeChange();
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isActive ? "border-[#7657F6] bg-[#F0ECFF]" : "border-[#EAEAEA] hover:border-[#D0D0D0]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-md shrink-0 flex items-center justify-center text-xs font-bold border border-[#EAEAEA]"
                      style={{ backgroundColor: template.preview.bg, color: template.preview.accent }}
                    >
                      Aa
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#171717] truncate">{template.name}</p>
                      <p className="text-[10px] text-[#777777] uppercase tracking-wide">{template.category}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* DESIGN */}
        <div>
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-4">Design</h3>
          <div className="space-y-6">
            <div className="space-y-3">
              <Label>Page Layout</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => { setLayout("classic"); markThemeChange(); }}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "classic" ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]" : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Classic
                </button>
                <button
                  onClick={() => { setLayout("minimal"); markThemeChange(); }}
                  className={`p-3 border rounded-lg text-center text-sm font-medium transition-all ${
                    layout === "minimal" ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]" : "border-[#EAEAEA] text-[#777777]"
                  }`}
                >
                  Minimal
                </button>
              </div>
            </div>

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
                    onClick={() => { setFont(f.value); markThemeChange(); }}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      font === f.value ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]" : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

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
                    onClick={() => { setBgStyle(b.value); markThemeChange(); }}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      bgStyle === b.value ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]" : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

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
                    onClick={() => { setRadius(r.value); markThemeChange(); }}
                    className={`p-2 border rounded-lg text-center text-xs font-medium transition-all ${
                      radius === r.value ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]" : "border-[#EAEAEA] text-[#777777]"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Accent Color</Label>
              <div className="flex flex-wrap gap-2">
                {["#7657F6", "#101114", "#16865B", "#D94B55", "#D99A35"].map((color) => (
                  <button
                    key={color}
                    onClick={() => { setAccentColor(color); markThemeChange(); }}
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
          <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider mb-2">Sections</h3>
          <p className="text-xs text-[#777777] mb-4">Add, reorder, edit, and toggle sections on your public page.</p>

          <div className="space-y-2 mb-4">
            {[...websiteDocument.sections].sort((a, b) => a.order - b.order).map((section, index) => (
              <div
                key={section.id}
                className={`rounded-lg border overflow-hidden ${
                  selectedSection === section.type ? "border-[#7657F6] bg-[#F0ECFF]" : "border-[#EAEAEA] bg-[#F8F8F6]"
                }`}
              >
                <div className="flex items-center justify-between p-2 gap-1">
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveSection(section.id, "up")}
                      disabled={index === 0}
                      className="text-[#777777] hover:text-[#171717] disabled:opacity-30 text-[10px] leading-none px-1"
                      aria-label="Move up"
                    >▲</button>
                    <button
                      type="button"
                      onClick={() => moveSection(section.id, "down")}
                      disabled={index === websiteDocument.sections.length - 1}
                      className="text-[#777777] hover:text-[#171717] disabled:opacity-30 text-[10px] leading-none px-1"
                      aria-label="Move down"
                    >▼</button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSection(section.type)}
                    className="flex-1 text-left"
                  >
                    <span className="text-sm font-medium text-[#171717] capitalize">{section.type}</span>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => duplicateSection(section.id)}
                      className="text-[#777777] hover:text-[#171717] p-1 text-xs"
                      title="Duplicate"
                    >⧉</button>
                    <button
                      type="button"
                      onClick={() => deleteSection(section.id)}
                      className="text-[#D94B55] hover:bg-red-50 p-1 rounded text-xs"
                      title="Delete"
                    >×</button>
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(section.type)}
                      className={`relative inline-flex h-4 w-8 items-center rounded-full transition-colors ${
                        section.visible ? "bg-[#16865B]" : "bg-gray-300"
                      }`}
                      title="Toggle visibility"
                    >
                      <span
                        className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                          section.visible ? "translate-x-[18px]" : "translate-x-[2px]"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {selectedSection === section.type && (
                  <div className="px-3 pb-3 pt-1 space-y-3 border-t border-[#EAEAEA]">
                    <div>
                      <label className="text-xs text-[#777777]">Heading</label>
                      <input
                        type="text"
                        value={section.content.heading || ""}
                        onChange={(e) => updateSectionContent(section.type, "heading", e.target.value)}
                        placeholder="Heading text"
                        className="w-full mt-1 px-2 py-1.5 text-sm rounded-md border border-[#EAEAEA] bg-white focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#777777]">Subheading</label>
                      <input
                        type="text"
                        value={section.content.subheading || ""}
                        onChange={(e) => updateSectionContent(section.type, "subheading", e.target.value)}
                        placeholder="Optional"
                        className="w-full mt-1 px-2 py-1.5 text-sm rounded-md border border-[#EAEAEA] bg-white focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
                      />
                    </div>

                    {["skills", "services", "experience", "education", "testimonials", "achievements"].includes(section.type) && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-semibold text-[#171717]">Items</label>
                          <button
                            type="button"
                            onClick={() => addSectionItem(section.type)}
                            className="text-xs font-medium text-[#7657F6] hover:underline"
                          >+ Add</button>
                        </div>
                        {(section.content.items || []).map((item, idx) => (
                          <div key={idx} className="bg-white rounded-lg border border-[#EAEAEA] p-2 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-medium text-[#777777]">Item {idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => removeSectionItem(section.type, idx)}
                                className="text-[#D94B55] text-xs hover:underline"
                              >Remove</button>
                            </div>
                            {Object.keys(item).map((field) => (
                              <input
                                key={field}
                                type="text"
                                value={item[field] || ""}
                                onChange={(e) => updateSectionItem(section.type, idx, field, e.target.value)}
                                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                                className="w-full px-2 py-1 text-xs rounded border border-[#EAEAEA] focus:outline-none focus:ring-1 focus:ring-[#7657F6]"
                              />
                            ))}
                          </div>
                        ))}
                        {(section.content.items || []).length === 0 && (
                          <p className="text-xs text-[#777777] italic">No items yet. Click &ldquo;+ Add&rdquo; to create one.</p>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => restoreSectionDefaults(section.id)}
                      className="text-xs text-[#777777] hover:text-[#171717] underline"
                    >Restore defaults</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <details className="mt-2">
            <summary className="cursor-pointer text-xs font-medium text-[#7657F6] hover:underline list-none">
              + Add section
            </summary>
            <div className="mt-2 space-y-1 max-h-64 overflow-y-auto pr-1">
              {SECTION_LIBRARY.filter((entry) => !websiteDocument.sections.some((s) => s.type === entry.type)).map((entry) => (
                <button
                  key={entry.type}
                  type="button"
                  onClick={() => addSection(entry.type)}
                  className="w-full text-left p-2 rounded-md border border-[#EAEAEA] hover:bg-[#F0ECFF] hover:border-[#7657F6]"
                >
                  <p className="text-sm font-medium text-[#171717]">{entry.label}</p>
                  <p className="text-[10px] text-[#777777]">{entry.description}</p>
                </button>
              ))}
              {SECTION_LIBRARY.every((entry) => websiteDocument.sections.some((s) => s.type === entry.type)) && (
                <p className="text-xs text-[#777777] italic py-2">All available sections are already on your page.</p>
              )}
            </div>
          </details>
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

      {/* Right Panel - Properties */}
      <div className="w-80 border-l border-[#EAEAEA] bg-white overflow-y-auto p-6 space-y-6 hidden lg:block">
        <h3 className="text-sm font-semibold text-[#171717] uppercase tracking-wider">Properties</h3>
        {!selectedSection ? (
          <p className="text-sm text-[#777777]">Select a section from the left panel to edit its properties.</p>
        ) : (
          (() => {
            const section = websiteDocument.sections.find((s) => s.type === selectedSection);
            if (!section) return null;
            return (
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-[#777777] uppercase tracking-wide mb-1">Editing</p>
                  <p className="text-sm font-semibold text-[#171717] capitalize">{section.type}</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Text Alignment</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["left", "center", "right"] as const).map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => updateSectionStyle(section.type, "alignment", a)}
                        className={`p-2 border rounded-lg text-xs font-medium capitalize ${
                          section.styles.alignment === a
                            ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                            : "border-[#EAEAEA] text-[#777777]"
                        }`}
                      >{a}</button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs">Background Color</Label>
                  <div className="flex flex-wrap gap-2">
                    {["transparent", "#FFFFFF", "#F8F8F6", "#F0ECFF", "#101114"].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => updateSectionStyle(section.type, "backgroundColor", color)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                          section.styles.backgroundColor === color ? "border-[#171717] scale-110" : "border-[#EAEAEA]"
                        }`}
                        style={{ backgroundColor: color === "transparent" ? "#fff" : color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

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
                        onClick={() => updateSectionStyle(section.type, "paddingTop", p.value)}
                        className={`p-2 border rounded-lg text-xs font-medium ${
                          section.styles.paddingTop === p.value
                            ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                            : "border-[#EAEAEA] text-[#777777]"
                        }`}
                      >{p.label}</button>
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
        <div className="h-12 border-b border-[#EAEAEA] bg-white flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-1">
            <button
              onClick={undo}
              disabled={historyIndex === 0}
              className="px-2 py-1 text-xs font-medium rounded-md text-[#777777] hover:bg-[#F8F8F6] disabled:opacity-30"
              title="Undo"
            >↶</button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="px-2 py-1 text-xs font-medium rounded-md text-[#777777] hover:bg-[#F8F8F6] disabled:opacity-30"
              title="Redo"
            >↷</button>
            <span className="text-[10px] text-[#777777] ml-2">
              {saveStatus === "saving" && "Saving..."}
              {saveStatus === "saved" && "✓ Saved"}
              {saveStatus === "error" && "✗ Save failed"}
              {saveStatus === "idle" && hasUnsavedChanges && "Unsaved changes"}
              {saveStatus === "idle" && !hasUnsavedChanges && "All changes saved"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {(["desktop", "tablet", "mobile"] as const).map((device) => (
              <button
                key={device}
                onClick={() => setPreviewDevice(device)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors capitalize ${
                  previewDevice === device ? "bg-[#F0ECFF] text-[#7657F6]" : "text-[#777777] hover:bg-[#F8F8F6]"
                }`}
              >{device}</button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-auto flex items-start justify-center p-6">
          <div
            className="bg-white shadow-2xl overflow-hidden transition-all duration-300"
            style={{
              width: previewDevice === "mobile" ? "375px" : previewDevice === "tablet" ? "768px" : "100%",
              borderRadius: "12px",
            }}
          >
            <StudioPreview
              identity={{
                full_name: identity.full_name,
                professional_title: identity.professional_title,
                bio: identity.bio,
                location: null,
                profile_image_url: null,
                cover_image_url: null,
              }}
              theme={{ accentColor, layout, font, radius, bgStyle }}
              doc={websiteDocument}
              templateId={templateId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}