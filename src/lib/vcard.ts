export function generateVCard(card: {
    name: string;
    title?: string | null;
    company?: string | null;
    email?: string | null;
    phone?: string | null;
    website?: string | null;
  }) {
    const parts = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${card.name}`,
    ];
  
    if (card.title) parts.push(`TITLE:${card.title}`);
    if (card.company) parts.push(`ORG:${card.company}`);
    if (card.email) parts.push(`EMAIL;TYPE=WORK:${card.email}`);
    if (card.phone) parts.push(`TEL;TYPE=CELL:${card.phone}`);
    if (card.website) parts.push(`URL:${card.website}`);
  
    parts.push("END:VCARD");
    return parts.join("\r\n");
  }
  
  export function downloadVCard(card: Parameters<typeof generateVCard>[0]) {
    const vcard = generateVCard(card);
    const blob = new Blob([vcard], { type: "text/vcard" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${card.name.replace(/\s+/g, "_")}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }