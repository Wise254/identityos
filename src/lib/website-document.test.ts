import { describe, it, expect } from "vitest";
import { normalizeDocument, DEFAULT_WEBSITE_DOCUMENT } from "./website-document";

describe("normalizeDocument", () => {
  it("returns default document for null input", () => {
    const result = normalizeDocument(null);
    expect(result).toEqual(DEFAULT_WEBSITE_DOCUMENT);
  });

  it("returns default document for non-object input", () => {
    expect(normalizeDocument("bad")).toEqual(DEFAULT_WEBSITE_DOCUMENT);
    expect(normalizeDocument(123)).toEqual(DEFAULT_WEBSITE_DOCUMENT);
  });

  it("normalizes section ordering by order field", () => {
    const messy = {
      version: 1,
      sections: [
        { id: "c", type: "contact" as const, order: 2, visible: true, content: {}, styles: {} },
        { id: "a", type: "hero" as const, order: 0, visible: true, content: {}, styles: {} },
        { id: "b", type: "about" as const, order: 1, visible: true, content: {}, styles: {} },
      ],
    };
    const result = normalizeDocument(messy);
    expect(result.sections.map((s) => s.type)).toEqual(["hero", "about", "contact"]);
  });

  it("renumbers orders sequentially", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "a", type: "hero" as const, order: 5, visible: true, content: {}, styles: {} },
        { id: "b", type: "about" as const, order: 10, visible: true, content: {}, styles: {} },
      ],
    };
    const result = normalizeDocument(doc);
    expect(result.sections.map((s) => s.order)).toEqual([0, 1]);
  });

  it("preserves visible flag — defaults to true when missing", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "a", type: "hero" as const, order: 0, content: {}, styles: {} } as any,
      ],
    };
    const result = normalizeDocument(doc);
    expect(result.sections[0].visible).toBe(true);
  });

  it("respects visible: false", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "a", type: "hero" as const, order: 0, visible: false, content: {}, styles: {} },
      ],
    };
    const result = normalizeDocument(doc);
    expect(result.sections[0].visible).toBe(false);
  });

  it("filters out invalid sections", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "a", type: "hero" as const, order: 0, visible: true, content: {}, styles: {} },
        { notASection: true },
        null,
      ],
    };
    const result = normalizeDocument(doc);
    expect(result.sections.length).toBe(1);
    expect(result.sections[0].type).toBe("hero");
  });
});