import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { CardEditForm } from "@/components/dashboard/card-edit-form";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function CardEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: card } = await supabase
    .from("business_cards")
    .select("*")
    .eq("id", id)
    .eq("user_id", user?.id)
    .single();

  if (!card) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <Link href="/dashboard/cards" className="inline-flex items-center gap-1 text-sm text-[#777777] hover:text-[#171717] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" /> Cards
        </Link>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Edit Card</h2>
      </div>

      <CardEditForm card={card} />
    </div>
  );
}