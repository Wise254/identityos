"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function NewIdentityPage() {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const supabase = createClient();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in.");
      setLoading(false);
      return;
    }

    const cleanUsername = username.toLowerCase().replace(/\s+/g, '-');

    const { error } = await supabase.from("identities").insert({
      user_id: user.id,
      username: cleanUsername,
      full_name: fullName,
      professional_title: title,
    });

    if (error) {
      // If the error is about a duplicate username
      if (error.code === "23505") {
        setError("This username is already taken. Please try another one.");
      } else {
        setError(error.message);
      }
      setLoading(false);
    } else {
      router.push("/dashboard/identities");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-[#777777] mb-4">
          <Link href="/dashboard/identities" className="hover:text-[#171717]">Identities</Link>
          <span>/</span>
          <span className="text-[#171717]">New</span>
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">Create Identity</h2>
        <p className="text-[#777777] mt-1">Set up your new digital space.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-8 rounded-2xl border border-[#EAEAEA] space-y-6 shadow-sm">
        {error && (
          <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="username">Username (your public URL)</Label>
          <div className="flex items-center gap-2">
            <span className="text-[#777777] text-sm whitespace-nowrap">identityos.com/</span>
            <Input
              id="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="janedoe"
              className="bg-[#F8F8F6] border-transparent focus:bg-white"
            />
          </div>
          <p className="text-xs text-[#777777] mt-1">Only letters, numbers, and hyphens. This cannot be changed easily later.</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jane Doe"
            className="bg-[#F8F8F6] border-transparent focus:bg-white"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Professional Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Product Designer"
            className="bg-[#F8F8F6] border-transparent focus:bg-white"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#EAEAEA]">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading} className="bg-[#7657F6] text-white hover:bg-[#6344e5]">
            {loading ? "Creating..." : "Create Identity"}
          </Button>
        </div>
      </form>
    </div>
  );
}