"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Identity = {
  id: string;
  full_name: string | null;
  professional_title: string | null;
  bio: string | null;
  location: string | null;
  is_published: boolean;
  discoverable?: boolean | null;
  skills?: string[] | null;
};

export function IdentityEditForm({ identity }: { identity: Identity }) {
  const [fullName, setFullName] = useState(identity.full_name || "");
  const [title, setTitle] = useState(identity.professional_title || "");
  const [bio, setBio] = useState(identity.bio || "");
  const [location, setLocation] = useState(identity.location || "");
  const [isPublished, setIsPublished] = useState(identity.is_published);
  const [discoverable, setDiscoverable] = useState(identity.discoverable ?? false);
  const [skillsInput, setSkillsInput] = useState((identity.skills || []).join(", "));
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const skillsArray = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const { error } = await supabase
      .from("identities")
      .update({
        full_name: fullName,
        professional_title: title,
        bio: bio,
        location: location,
        is_published: isPublished,
        discoverable,
        skills: skillsArray,
      })
      .eq("id", identity.id);

    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMessage({ type: "success", text: "Identity saved successfully!" });
      router.refresh(); // Refresh server data
    }
    setLoading(false);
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

<div className="space-y-3">
        <div className="flex items-center justify-between bg-[#F8F8F6] p-4 rounded-xl border border-[#EAEAEA]">
          <div>
            <Label className="text-base font-medium">Publish this identity</Label>
            <p className="text-sm text-[#777777]">Make your profile visible to the public.</p>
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

        <div className="flex items-center justify-between bg-[#F8F8F6] p-4 rounded-xl border border-[#EAEAEA]">
          <div>
            <Label className="text-base font-medium">List in Explore directory</Label>
            <p className="text-sm text-[#777777]">Let others discover you on the public directory.</p>
          </div>
          <button
            type="button"
            onClick={() => setDiscoverable(!discoverable)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              discoverable ? "bg-[#7657F6]" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                discoverable ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Professional Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <textarea
          id="bio"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          placeholder="Tell the world about yourself..."
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Nairobi, Kenya" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Skills (comma separated)</Label>
        <Input
          id="skills"
          value={skillsInput}
          onChange={(e) => setSkillsInput(e.target.value)}
          placeholder="React, TypeScript, Product Design"
        />
        <p className="text-xs text-[#777777]">Used for search in the Explore directory.</p>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-[#EAEAEA]">
        <Button type="button" variant="outline" onClick={() => router.push("/dashboard/identities")}>
          Back
        </Button>
        <Button type="submit" disabled={loading} className="bg-[#7657F6] text-white hover:bg-[#6344e5]">
          {loading ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}