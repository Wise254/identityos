// TypeScript schema for the structured website document stored in identities.website_document

export type SectionType =
  | "hero"
  | "about"
  | "portfolio"
  | "experience"
  | "education"
  | "skills"
  | "services"
  | "testimonials"
  | "achievements"
  | "contact"
  | "footer";

export type SectionContent = {
  heading?: string;
  subheading?: string;
  body?: string;
  ctaText?: string;
  ctaLink?: string;
  // Rich fields
  items?: Array<Record<string, string>>; // Generic array of structured items
};

export type WebsiteSection = {
  id: string;
  type: SectionType;
  order: number;
  visible: boolean;
  content: SectionContent;
  styles: {
    alignment?: "left" | "center" | "right";
    backgroundColor?: string;
    textColor?: string;
    paddingTop?: string;
    paddingBottom?: string;
  };
};

export type WebsiteDocument = {
  version: number;
  sections: WebsiteSection[];
};

export const CURRENT_DOCUMENT_VERSION = 2;

export const DEFAULT_WEBSITE_DOCUMENT: WebsiteDocument = {
  version: CURRENT_DOCUMENT_VERSION,
  sections: [
    { id: "hero", type: "hero", order: 0, visible: true, content: {}, styles: {} },
    { id: "about", type: "about", order: 1, visible: true, content: { heading: "About" }, styles: {} },
    { id: "portfolio", type: "portfolio", order: 2, visible: true, content: { heading: "Selected Work" }, styles: {} },
    { id: "contact", type: "contact", order: 3, visible: true, content: { heading: "Get in touch" }, styles: {} },
  ],
};

// ───────────────────────────────────────
// SECTION LIBRARY
// ───────────────────────────────────────

export type SectionLibraryEntry = {
  type: SectionType;
  label: string;
  description: string;
  defaultHeading: string;
  defaultItems?: Array<Record<string, string>>;
};

export const SECTION_LIBRARY: SectionLibraryEntry[] = [
  { type: "hero", label: "Hero", description: "Top of the page with your name and tagline", defaultHeading: "" },
  { type: "about", label: "About", description: "Your biography and story", defaultHeading: "About" },
  { type: "skills", label: "Skills", description: "A list of skills or expertise", defaultHeading: "Skills", defaultItems: [{ name: "Skill" }] },
  { type: "services", label: "Services", description: "What you offer to clients", defaultHeading: "Services", defaultItems: [{ title: "Service", description: "Describe this service" }] },
  { type: "portfolio", label: "Portfolio", description: "Selected work from your projects", defaultHeading: "Selected Work" },
  { type: "experience", label: "Experience", description: "Work history with roles and companies", defaultHeading: "Experience", defaultItems: [{ role: "Role", company: "Company", duration: "2020 – Present", description: "" }] },
  { type: "education", label: "Education", description: "Degrees, programs, and certifications", defaultHeading: "Education", defaultItems: [{ degree: "Degree", institution: "Institution", year: "2020", description: "" }] },
  { type: "testimonials", label: "Testimonials", description: "Quotes from people you've worked with", defaultHeading: "Testimonials", defaultItems: [{ quote: "Great to work with!", author: "Name", role: "Role" }] },
  { type: "achievements", label: "Achievements", description: "Awards and recognitions", defaultHeading: "Achievements", defaultItems: [{ title: "Award", year: "2024", description: "" }] },
  { type: "contact", label: "Contact", description: "Contact form for visitors", defaultHeading: "Get in touch" },
];

export function createSection(type: SectionType): WebsiteSection {
  const entry = SECTION_LIBRARY.find((s) => s.type === type);
  const id = `${type}-${Math.random().toString(36).substring(2, 10)}`;

  return {
    id,
    type,
    order: 0,
    visible: true,
    content: {
      heading: entry?.defaultHeading || "",
      items: entry?.defaultItems ? JSON.parse(JSON.stringify(entry.defaultItems)) : undefined,
    },
    styles: {},
  };
}

export function normalizeDocument(doc: unknown): WebsiteDocument {
  if (!doc || typeof doc !== "object") return DEFAULT_WEBSITE_DOCUMENT;
  const d = doc as Partial<WebsiteDocument>;
  if (!Array.isArray(d.sections) || d.sections.length === 0) {
    return DEFAULT_WEBSITE_DOCUMENT;
  }
  return {
    version: d.version || CURRENT_DOCUMENT_VERSION,
    sections: d.sections
      .filter((s): s is WebsiteSection => !!s && typeof s === "object" && typeof (s as WebsiteSection).type === "string")
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((s, i) => ({
        id: s.id || `${s.type}-${i}`,
        type: s.type,
        order: i,
        visible: s.visible !== false,
        content: s.content || {},
        styles: s.styles || {},
      })),
  };
}