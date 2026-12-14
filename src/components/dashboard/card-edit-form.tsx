"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Card = {
  id: string;
  slug: string;
  name: string;
  title: string | null;
  company: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
};

export function CardEditForm({ card }: { card: Card }) {
  const [name, setName] = useState(card.name);
  const [title, setTitle] = useState(card.title || "");
  const [company, setCompany] = useState(card.company || "");
  const [email, setEmail] = useState(card.email || "");
  const [phone, setPhone] = useState(card.phone || "");
  const [website, setWebsite] = useState(card.website || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const { error } = await supabase
      .from("business_cards")
      .update({ name, title, company, email, phone, website })
      .eq("id", card.id);

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({ type: "success", text: "Card saved successfully." });
      router.refresh();
    }
    setLoading(false);
  };

  const handleDuplicate = async () => {
    setLoading(true);
    const newSlug = `${card.slug}-copy-${Math.random().toString(36).substring(2, 6)}`;

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("business_cards").insert({
      user_id: user.id,
      slug: newSlug,
      name: card.name,
      title: card.title,
      company: card.company,
      email: card.email,
      phone: card.phone,
      website: card.website,
    });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
    } else {
      router.push("/dashboard/cards");
      router.refresh();
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this card? This cannot be undone.")) return;
    setLoading(true);
    const { error } = await supabase.from("business_cards").delete().eq("id", card.id);
    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
    } else {
      router.push("/dashboard/cards");
      router.refresh();
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-[#EAEAEA] space-y-6 shadow-sm">
      {message && (
        <div className={`p-3 text-sm rounded-lg ${
          message.type === "success" ? "text-[#16865B] bg-[#16865B]/10" : "text-[#D94B55] bg-[#D94B55]/10"
        }`}>
          {message.text}
        </div>
      )}

      <div className="space-y-2">
        <Label>Card URL</Label>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-[#777777]">identityos.com/card/</span>
          <span className="font-medium text-[#171717]">{card.slug}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Job Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="company">Company</Label>
        <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Website</Label>
        <Input id="website" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-[#EAEAEA]">
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={handleDelete} disabled={loading} className="text-[#D94B55] hover:text-[#D94B55] hover:bg-red-50">
            Delete
          </Button>
          <Button type="button" variant="outline" onClick={handleDuplicate} disabled={loading}>
            Duplicate
          </Button>
        </div>
        <div className="flex gap-3">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading} className="bg-[#7657F6] text-white hover:bg-[#6344e5]">
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}