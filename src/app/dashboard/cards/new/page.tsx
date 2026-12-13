"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function NewCardPage() {
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [slug, setSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in.");
      setLoading(false);
      return;
    }

    const cleanSlug = slug.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const { error: insertError } = await supabase.from("business_cards").insert({
      user_id: user.id,
      name,
      title,
      company,
      email,
      phone,
      website,
      slug: cleanSlug,
    });

    if (insertError) {
      if (insertError.code === "23505") {
        setError("This URL is already taken. Try another one.");
      } else {
        setError(insertError.message);
      }
      setLoading(false);
    } else {
      router.push("/dashboard/cards");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-[#777777] mb-4">
          <Link href="/dashboard/cards" className="hover:text-[#171717]">Cards</Link>
          <span>/</span>
          <span className="text-[#171717]">New</span>
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Create Digital Card</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-[#EAEAEA] space-y-6 shadow-sm">
        {error && (
          <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="slug">Card URL</Label>
          <div className="flex items-center gap-2">
            <span className="text-[#777777] text-sm whitespace-nowrap">identityos.com/card/</span>
            <Input
              id="slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="jane-doe"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product Designer" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="company">Company</Label>
          <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Inc." />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@acme.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+254 700 000 000" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input id="website" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://acme.com" />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#EAEAEA]">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading} className="bg-[#7657F6] text-white hover:bg-[#6344e5]">
            {loading ? "Creating..." : "Create Card"}
          </Button>
        </div>
      </form>
    </div>
  );
}