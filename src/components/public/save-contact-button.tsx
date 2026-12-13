"use client";

import { Download } from "lucide-react";
import { downloadVCard } from "@/lib/vcard";

export function SaveContactButton({ card }: { card: any }) {
  return (
    <button
      onClick={() => downloadVCard(card)}
      className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#7657F6] hover:underline"
    >
      <Download className="w-4 h-4" /> Save Contact
    </button>
  );
}