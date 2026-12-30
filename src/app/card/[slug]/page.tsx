import type { CSSProperties } from "react";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Mail, Phone, Globe, Building2 } from "lucide-react";
import { SaveContactButton } from "@/components/public/save-contact-button";
import { QRVisitTracker } from "@/components/public/qr-visit-tracker";

export const dynamic = "force-dynamic";

function isColorDark(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export default async function PublicCardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: card } = await supabase
    .from("business_cards")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("visibility", "public")
    .single();

  if (!card) {
    notFound();
  }

  const brandColor = card.brand_color || "#7657F6";
  const bgColor = card.background_color || "#FFFFFF";
  const accentStyle = card.accent_style || "gradient";

  const headerStyle: CSSProperties =
    accentStyle === "gradient"
      ? { background: `linear-gradient(135deg, ${brandColor}, ${brandColor}DD)` }
      : accentStyle === "solid"
      ? { background: brandColor }
      : { background: "transparent" };

  const isDarkBg = bgColor.toLowerCase() !== "#ffffff" && isColorDark(bgColor);
  const textPrimary = isDarkBg ? "#F8F8F6" : "#171717";
  const textSecondary = isDarkBg ? "#AAAAAA" : "#777777";

  return (
    <div className="min-h-screen bg-[#101114] flex items-center justify-center p-4">
      <QRVisitTracker identityId={card.identity_id || null} />
      <div
        className="w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: bgColor }}
      >
        {/* Header */}
        <div className="h-32 relative" style={headerStyle}>
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div
              className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center text-3xl font-bold border-4 border-white"
              style={{ color: brandColor }}
            >
              {card.name?.charAt(0) || "?"}
            </div>
          </div>
        </div>

        <div className="pt-16 px-6 pb-8 text-center">
          <h1 className="text-2xl font-bold" style={{ color: textPrimary }}>
            {card.name}
          </h1>
          {card.title && (
            <p className="text-sm mt-1" style={{ color: textSecondary }}>
              {card.title}
            </p>
          )}
          {card.company && (
            <p
              className="text-sm font-medium mt-1 flex items-center justify-center gap-1"
              style={{ color: textPrimary }}
            >
              <Building2 className="w-3 h-3" /> {card.company}
            </p>
          )}

          <div className="mt-8 space-y-3">
            {card.email && (
              <a
                href={`mailto:${card.email}`}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: isDarkBg ? "rgba(255,255,255,0.05)" : "#F8F8F6",
                  color: textPrimary,
                }}
              >
                <Mail className="w-4 h-4" style={{ color: brandColor }} /> {card.email}
              </a>
            )}
            {card.phone && (
              <a
                href={`tel:${card.phone}`}
                className="flex items-center justify-center gap-3 w-full p-3 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: isDarkBg ? "rgba(255,255,255,0.05)" : "#F8F8F6",
                  color: textPrimary,
                }}
              >
                <Phone className="w-4 h-4" style={{ color: brandColor }} /> {card.phone}
              </a>
            )}
            {card.website && (
              <a
                href={card.website}
                target="_blank"
                className="flex items-center justify-center gap-3 w-full p-3 rounded-xl text-sm font-medium transition-colors"
                style={{
                  backgroundColor: isDarkBg ? "rgba(255,255,255,0.05)" : "#F8F8F6",
                  color: textPrimary,
                }}
              >
                <Globe className="w-4 h-4" style={{ color: brandColor }} />{" "}
                {card.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </div>

          <SaveContactButton card={card} />
        </div>
      </div>
    </div>
  );
}