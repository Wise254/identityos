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

export type WebsiteSection = {
  id: string;
  type: SectionType;
  order: number;
  visible: boolean;
  content: {
    heading?: string;
    subheading?: string;
    body?: string;
    ctaText?: string;
    ctaLink?: string;
  };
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

export const DEFAULT_WEBSITE_DOCUMENT: WebsiteDocument = {
  version: 1,
  sections: [
    { id: "hero", type: "hero", order: 0, visible: true, content: {}, styles: {} },
    { id: "about", type: "about", order: 1, visible: true, content: {}, styles: {} },
    { id: "portfolio", type: "portfolio", order: 2, visible: true, content: {}, styles: {} },
    { id: "contact", type: "contact", order: 3, visible: true, content: {}, styles: {} },
  ],
};

export function normalizeDocument(doc: unknown): WebsiteDocument {
  if (!doc || typeof doc !== "object") return DEFAULT_WEBSITE_DOCUMENT;
  const d = doc as Partial<WebsiteDocument>;
  if (!Array.isArray(d.sections) || d.sections.length === 0) {
    return DEFAULT_WEBSITE_DOCUMENT;
  }
  return {
    version: d.version || 1,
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