import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedGrid, AnimatedCard } from "@/components/dashboard/animated-grid";
import { QRCodeSVG } from "qrcode.react";

export default async function CardsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: cards } = await supabase
    .from("business_cards")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Digital Business Cards</h2>
          <p className="text-[#777777] mt-1">Share your details instantly.</p>
        </div>
        <Link href="/dashboard/cards/new">
          <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5] gap-2">
            <Plus className="w-4 h-4" /> New Card
          </Button>
        </Link>
      </div>

      {!cards || cards.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <CreditCard className="w-12 h-12 text-[#EAEAEA] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[#171717]">No cards yet</h3>
          <p className="text-[#777777] mt-1 mb-6 max-w-sm mx-auto">
            Create a digital business card to share your contact details with a single tap.
          </p>
          <Link 
            href="/dashboard/cards/new"
            className="inline-block bg-[#7657F6] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#6344e5] transition-colors"
          >
            Create your first card
          </Link>
        </div>
      ) : (
        <AnimatedGrid>
          {cards.map((card) => (
            <AnimatedCard key={card.id}>
              <div className="bg-white border border-[#EAEAEA] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-[#F0ECFF] rounded-full flex items-center justify-center text-2xl font-semibold text-[#7657F6]">
                    {card.name?.charAt(0) || "?"}
                  </div>
                  <div className="bg-white p-1.5 border border-[#EAEAEA] rounded-lg">
                  <QRCodeSVG 
                      value={`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/card/${card.slug}?src=qr`} 
                      size={48}
                    />
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-[#171717]">{card.name}</h3>
                <p className="text-sm text-[#777777] mb-4">{card.title || "No title"}</p>
                <div className="flex items-center justify-between pt-4 border-t border-[#EAEAEA] mt-auto">
                  <span className="text-xs text-[#777777]">/{card.slug}</span>
                  <div className="flex items-center gap-3">
                    <Link 
                      href={`/dashboard/cards/${card.id}`}
                      className="text-sm font-medium text-[#777777] hover:text-[#171717]"
                    >
                      Edit
                    </Link>
                    <Link 
                      href={`/card/${card.slug}`}
                      target="_blank"
                      className="text-sm font-medium text-[#7657F6] hover:text-[#6344e5]"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            </AnimatedCard>
          ))}
        </AnimatedGrid>
      )}
    </div>
  );
}