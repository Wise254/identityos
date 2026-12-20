import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { Mail, Phone, Globe, Building2 } from "lucide-react";
import { SaveContactButton } from "@/components/public/save-contact-button";

export const dynamic = 'force-dynamic';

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

  return (
    <div className="min-h-screen bg-[#101114] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden">
        
        {/* Header / Brand */}
        <div className="h-32 bg-gradient-to-br from-[#7657F6] to-[#5B3FE0] relative">
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
            <div className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center text-3xl font-bold text-[#7657F6] border-4 border-white">
              {card.name?.charAt(0) || "?"}
            </div>
          </div>
        </div>

        <div className="pt-16 px-6 pb-8 text-center">
          <h1 className="text-2xl font-bold text-[#171717]">{card.name}</h1>
          {card.title && (
            <p className="text-sm text-[#777777] mt-1">{card.title}</p>
          )}
          {card.company && (
            <p className="text-sm font-medium text-[#171717] mt-1 flex items-center justify-center gap-1">
              <Building2 className="w-3 h-3" /> {card.company}
            </p>
          )}

          <div className="mt-8 space-y-3">
            {card.email && (
              <a href={`mailto:${card.email}`} className="flex items-center justify-center gap-3 w-full p-3 bg-[#F8F8F6] rounded-xl text-sm font-medium text-[#171717] hover:bg-[#F0ECFF] transition-colors">
                <Mail className="w-4 h-4 text-[#7657F6]" /> {card.email}
              </a>
            )}
            {card.phone && (
              <a href={`tel:${card.phone}`} className="flex items-center justify-center gap-3 w-full p-3 bg-[#F8F8F6] rounded-xl text-sm font-medium text-[#171717] hover:bg-[#F0ECFF] transition-colors">
                <Phone className="w-4 h-4 text-[#7657F6]" /> {card.phone}
              </a>
            )}
            {card.website && (
              <a href={card.website} target="_blank" className="flex items-center justify-center gap-3 w-full p-3 bg-[#F8F8F6] rounded-xl text-sm font-medium text-[#171717] hover:bg-[#F0ECFF] transition-colors">
                <Globe className="w-4 h-4 text-[#7657F6]" /> {card.website.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>

          <SaveContactButton card={card} />
        </div>
      </div>
    </div>
  );
}