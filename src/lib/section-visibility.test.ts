import { describe, it, expect } from "vitest";
import { isSectionVisible } from "./section-visibility";

describe("isSectionVisible", () => {
  it("returns true when document is null (fallback)", () => {
    expect(isSectionVisible(null, "about")).toBe(true);
  });

  it("returns true when section does not exist in document", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "hero", type: "hero" as const, order: 0, visible: true, content: {}, styles: {} },
      ],
    };
    expect(isSectionVisible(doc, "about")).toBe(true);
  });

  it("returns true when section is visible", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "about", type: "about" as const, order: 0, visible: true, content: {}, styles: {} },
      ],
    };
    expect(isSectionVisible(doc, "about")).toBe(true);
  });

  it("returns false when section is hidden", () => {
    const doc = {
      version: 1,
      sections: [
        { id: "about", type: "about" as const, order: 0, visible: false, content: {}, styles: {} },
      ],
    };
    expect(isSectionVisible(doc, "about")).toBe(false);
  });
});