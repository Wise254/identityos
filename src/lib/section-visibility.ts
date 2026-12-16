import { normalizeDocument, SectionType } from "./website-document";

export function isSectionVisible(doc: unknown, type: SectionType): boolean {
  const normalized = normalizeDocument(doc);
  const section = normalized.sections.find((s) => s.type === type);
  // If no section entry exists, fall back to visible by default (preserves existing identities)
  if (!section) return true;
  return section.visible;
}