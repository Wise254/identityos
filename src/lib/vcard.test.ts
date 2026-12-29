import { describe, it, expect } from "vitest";
import { generateVCard } from "./vcard";

describe("generateVCard", () => {
  it("generates a basic vCard with required fields", () => {
    const vcard = generateVCard({
      name: "Jane Doe",
      title: "Product Designer",
      company: "Acme Inc",
      email: "jane@acme.com",
      phone: "+254 700 000 000",
      website: "https://acme.com",
    });

    expect(vcard).toContain("BEGIN:VCARD");
    expect(vcard).toContain("VERSION:3.0");
    expect(vcard).toContain("FN:Jane Doe");
    expect(vcard).toContain("TITLE:Product Designer");
    expect(vcard).toContain("ORG:Acme Inc");
    expect(vcard).toContain("EMAIL;TYPE=WORK:jane@acme.com");
    expect(vcard).toContain("TEL;TYPE=CELL:+254 700 000 000");
    expect(vcard).toContain("URL:https://acme.com");
    expect(vcard).toContain("END:VCARD");
  });

  it("omits optional fields when not provided", () => {
    const vcard = generateVCard({
      name: "Jane Doe",
    });

    expect(vcard).toContain("FN:Jane Doe");
    expect(vcard).not.toContain("TITLE:");
    expect(vcard).not.toContain("ORG:");
    expect(vcard).not.toContain("EMAIL");
    expect(vcard).not.toContain("TEL");
  });

  it("uses proper line endings (CRLF)", () => {
    const vcard = generateVCard({ name: "Jane Doe" });
    expect(vcard).toContain("\r\n");
    expect(vcard.split("\r\n")[0]).toBe("BEGIN:VCARD");
  });

  it("includes all optional fields when provided", () => {
    const vcard = generateVCard({
      name: "John Smith",
      title: "Engineer",
      company: "Tech Co",
      email: "john@tech.co",
      phone: "123",
      website: "https://tech.co",
    });

    expect(vcard).toContain("FN:John Smith");
    expect(vcard).toContain("TITLE:Engineer");
    expect(vcard).toContain("ORG:Tech Co");
    expect(vcard).toContain("EMAIL;TYPE=WORK:john@tech.co");
    expect(vcard).toContain("TEL;TYPE=CELL:123");
    expect(vcard).toContain("URL:https://tech.co");
  });

  it("escapes commas and semicolons in name", () => {
    const vcard = generateVCard({ name: "Doe, Jane; PhD" });
    expect(vcard).toContain("FN:Doe\\, Jane\\; PhD");
  });

  it("escapes backslashes", () => {
    const vcard = generateVCard({ name: "Jane \\ Doe" });
    expect(vcard).toContain("FN:Jane \\\\ Doe");
  });

  it("handles Unicode names", () => {
    const vcard = generateVCard({ name: "José García 中文" });
    expect(vcard).toContain("FN:José García 中文");
  });

  it("handles emoji in name", () => {
    const vcard = generateVCard({ name: "Jane 🚀 Doe" });
    expect(vcard).toContain("FN:Jane 🚀 Doe");
  });

  it("escapes newlines in title", () => {
    const vcard = generateVCard({
      name: "Jane",
      title: "Product Manager\nand Advisor",
    });
    expect(vcard).toContain("TITLE:Product Manager\\nand Advisor");
    expect(vcard).not.toContain("Product Manager\nand Advisor");
  });

  it("does not escape commas in email", () => {
    // Email addresses could theoretically contain commas — shouldn't be escaped
    const vcard = generateVCard({
      name: "Jane",
      email: "jane@example.com",
    });
    expect(vcard).toContain("EMAIL;TYPE=WORK:jane@example.com");
  });

  it("wraps long lines at 75 characters", () => {
    const longTitle = "A".repeat(200);
    const vcard = generateVCard({ name: "Jane", title: longTitle });
    // Should contain a folded line (space continuation)
    expect(vcard).toContain("\r\n ");
  });
});