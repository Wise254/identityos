import { describe, it, expect } from "vitest";
import { TEMPLATES, getTemplate, TEMPLATE_CATEGORIES } from "./templates";

describe("templates registry", () => {
  it("has exactly 12 templates", () => {
    expect(TEMPLATES.length).toBe(12);
  });

  it("every template has a unique id", () => {
    const ids = TEMPLATES.map((t) => t.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("every template has all required fields", () => {
    for (const t of TEMPLATES) {
      expect(t.id).toBeTruthy();
      expect(t.name).toBeTruthy();
      expect(t.description).toBeTruthy();
      expect(t.category).toBeTruthy();
      expect(t.theme.accentColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(["classic", "minimal", "editorial", "dark", "bold"]).toContain(t.theme.layout);
      expect(["sans", "serif", "mono"]).toContain(t.theme.font);
    }
  });

  it("every template's category is in TEMPLATE_CATEGORIES", () => {
    for (const t of TEMPLATES) {
      expect(TEMPLATE_CATEGORIES).toContain(t.category);
    }
  });

  it("getTemplate returns the correct template", () => {
    const t = getTemplate("the-minimalist");
    expect(t?.name).toBe("The Minimalist");
  });

  it("getTemplate returns undefined for unknown id", () => {
    expect(getTemplate("not-a-template")).toBeUndefined();
  });
});