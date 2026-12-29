"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateCard, duplicateCard, deleteCard } from "@/app/actions/card";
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
  is_published?: boolean | null;
  visibility?: string | null;
  brand_color?: string | null;
  background_color?: string | null;
  accent_style?: string | null;
};

export function CardEditForm({ card }: { card: Card }) {
  const [name, setName] = useState(card.name);
  const [title, setTitle] = useState(card.title || "");
  const [company, setCompany] = useState(card.company || "");
  const [email, setEmail] = useState(card.email || "");
  const [phone, setPhone] = useState(card.phone || "");
  const [website, setWebsite] = useState(card.website || "");
  const [isPublished, setIsPublished] = useState(card.is_published ?? true);
  const [visibility, setVisibility] = useState(card.visibility || "public");
  const [brandColor, setBrandColor] = useState(card.brand_color || "#7657F6");
  const [backgroundColor, setBackgroundColor] = useState(card.background_color || "#FFFFFF");
  const [accentStyle, setAccentStyle] = useState(card.accent_style || "gradient");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const result = await updateCard({
      id: card.id,
      name,
      title: title || null,
      company: company || null,
      email: email || null,
      phone: phone || null,
      website: website || null,
      is_published: isPublished,
      visibility,
      brand_color: brandColor,
      background_color: backgroundColor,
      accent_style: accentStyle,
    });

    if (!result.success) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: "Card saved successfully." });
      router.refresh();
    }
    setLoading(false);
  };

  const handleDuplicate = async () => {
    setLoading(true);
    const result = await duplicateCard(card.id);

    if (!result.success) {
      setMessage({ type: "error", text: result.error });
      setLoading(false);
    } else {
      router.push("/dashboard/cards");
      router.refresh();
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this card? This cannot be undone.")) return;
    setLoading(true);
    const result = await deleteCard(card.id);
    if (!result.success) {
      setMessage({ type: "error", text: result.error });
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

      <div className="flex items-center justify-between bg-[#F8F8F6] p-4 rounded-xl border border-[#EAEAEA]">
        <div>
          <Label className="text-base font-medium">Published</Label>
          <p className="text-sm text-[#777777]">Make this card publicly accessible.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsPublished(!isPublished)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            isPublished ? "bg-[#16865B]" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isPublished ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="visibility">Visibility</Label>
        <select
          id="visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="w-full h-10 rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        >
          <option value="public">Public — anyone can view</option>
          <option value="unlisted">Unlisted — direct link only</option>
          <option value="private">Private — only you can see</option>
        </select>
      </div>

      <div className="pt-6 border-t border-[#EAEAEA] space-y-4">
        <h3 className="text-sm font-semibold text-[#171717]">Card Appearance</h3>

        <div className="space-y-2">
          <Label htmlFor="brandColor">Brand Color</Label>
          <div className="flex items-center gap-3">
            <input
              id="brandColor"
              type="color"
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              className="w-12 h-10 rounded border border-[#EAEAEA] cursor-pointer"
            />
            <Input
              value={brandColor}
              onChange={(e) => setBrandColor(e.target.value)}
              placeholder="#7657F6"
              className="w-32 font-mono text-sm"
            />
            <div className="flex gap-2 ml-auto">
              {["#7657F6", "#101114", "#16865B", "#D94B55", "#D99A35"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBrandColor(c)}
                  className="w-8 h-8 rounded-full border-2 border-[#EAEAEA] hover:scale-110 transition-transform"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="backgroundColor">Background Color</Label>
          <div className="flex items-center gap-3">
            <input
              id="backgroundColor"
              type="color"
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              className="w-12 h-10 rounded border border-[#EAEAEA] cursor-pointer"
            />
            <Input
              value={backgroundColor}
              onChange={(e) => setBackgroundColor(e.target.value)}
              placeholder="#FFFFFF"
              className="w-32 font-mono text-sm"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="accentStyle">Accent Style</Label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "gradient", label: "Gradient" },
              { value: "solid", label: "Solid" },
              { value: "minimal", label: "Minimal" },
            ].map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => setAccentStyle(s.value)}
                className={`p-2 border rounded-lg text-xs font-medium ${
                  accentStyle === s.value
                    ? "border-[#7657F6] bg-[#F0ECFF] text-[#7657F6]"
                    : "border-[#EAEAEA] text-[#777777]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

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