// vCard generator with RFC 2426 / 6350-compliant escaping

/**
 * Escapes a value for vCard format:
 * - Backslashes → double backslash
 * - Newlines → literal \n
 * - Commas → \, (for certain fields)
 * - Semicolons → \; (for structured fields)
 */
function escapeVCardValue(value: string, escapeCommas = true): string {
  let result = value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/\r\n/g, "\\n")
    .replace(/\r/g, "\\n");

  if (escapeCommas) {
    result = result.replace(/,/g, "\\,");
  }

  result = result.replace(/;/g, "\\;");

  return result;
}

/**
 * Wraps long lines at 75 octets per RFC 6350 (with space continuation).
 * For most vCard consumers, line wrapping is optional but recommended.
 */
function foldLine(line: string): string {
  if (line.length <= 75) return line;

  const parts: string[] = [line.slice(0, 75)];
  let remaining = line.slice(75);

  while (remaining.length > 0) {
    parts.push(" " + remaining.slice(0, 74));
    remaining = remaining.slice(74);
  }

  return parts.join("\r\n");
}

export function generateVCard(card: {
  name: string;
  title?: string | null;
  company?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
}) {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCardValue(card.name)}`,
  ];

  if (card.title) {
    lines.push(`TITLE:${escapeVCardValue(card.title)}`);
  }

  if (card.company) {
    lines.push(`ORG:${escapeVCardValue(card.company, false)}`);
  }

  if (card.email) {
    lines.push(`EMAIL;TYPE=WORK:${escapeVCardValue(card.email, false)}`);
  }

  if (card.phone) {
    // Phone numbers should not escape commas — some have (555) 123-4567 style
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(card.phone, false)}`);
  }

  if (card.website) {
    lines.push(`URL:${escapeVCardValue(card.website, false)}`);
  }

  lines.push("END:VCARD");

  return lines.map(foldLine).join("\r\n");
}

export function downloadVCard(card: Parameters<typeof generateVCard>[0]) {
  const vcard = generateVCard(card);
  const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  // Sanitize filename for cross-platform safety
  const safeName = card.name.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 50) || "contact";
  link.download = `${safeName}.vcf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}