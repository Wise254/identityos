"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateIdentity, updateIdentitySlugAndVisibility } from "@/app/actions/identity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateImageFile, generateStoragePath } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

type Identity = {
  id: string;
  full_name: string | null;
  professional_title: string | null;
  bio: string | null;
  location: string | null;
  is_published: boolean;
  discoverable?: boolean | null;
  skills?: string[] | null;
  profile_image_url?: string | null;
  cover_image_url?: string | null;
  username?: string;
  visibility?: string;
};

export function IdentityEditForm({ identity }: { identity: Identity }) {
  const [fullName, setFullName] = useState(identity.full_name || "");
  const [title, setTitle] = useState(identity.professional_title || "");
  const [bio, setBio] = useState(identity.bio || "");
  const [location, setLocation] = useState(identity.location || "");
  const [isPublished, setIsPublished] = useState(identity.is_published);
  const [discoverable, setDiscoverable] = useState(identity.discoverable ?? false);
  const [skillsInput, setSkillsInput] = useState((identity.skills || []).join(", "));
  const [profileImageUrl, setProfileImageUrl] = useState(identity.profile_image_url || "");
  const [coverImageUrl, setCoverImageUrl] = useState(identity.cover_image_url || "");
  const [username, setUsername] = useState(identity.username || "");
  const [visibility, setVisibility] = useState(identity.visibility || "public");
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);
  
  const router = useRouter();
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const skillsArray = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    // 1. Save the main fields
    const result = await updateIdentity({
      id: identity.id,
      full_name: fullName,
      professional_title: title || null,
      bio: bio || null,
      location: location || null,
      is_published: isPublished,
      discoverable,
      skills: skillsArray,
      profile_image_url: profileImageUrl || null,
      cover_image_url: coverImageUrl || null,
    });

    if (!result.success) {
      setMessage({ type: "error", text: result.error });
      setLoading(false);
      return;
    }

    // 2. Save username + visibility (with unique check)
    const slugResult = await updateIdentitySlugAndVisibility({
      id: identity.id,
      username: username.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      visibility,
    });

    if (!slugResult.success) {
      setMessage({ type: "error", text: slugResult.error });
      setLoading(false);
      return;
    }

    setMessage({ type: "success", text: "Identity saved successfully!" });
    router.refresh();
    setLoading(false);
  };

  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setMessage({ type: "error", text: validation.error });
      return;
    }

    setUploadingProfile(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setUploadingProfile(false);
      return;
    }

    const path = generateStoragePath("profiles", user.id, file.name);
    const { error: uploadError } = await supabase.storage
      .from("profile-images")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setMessage({ type: "error", text: "Upload failed: " + uploadError.message });
      setUploadingProfile(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("profile-images")
      .getPublicUrl(path);

    setProfileImageUrl(publicUrl);
    setUploadingProfile(false);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setMessage({ type: "error", text: validation.error });
      return;
    }

    setUploadingCover(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setUploadingCover(false);
      return;
    }

    const path = generateStoragePath("covers", user.id, file.name);
    const { error: uploadError } = await supabase.storage
      .from("cover-images")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      setMessage({ type: "error", text: "Upload failed: " + uploadError.message });
      setUploadingCover(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("cover-images")
      .getPublicUrl(path);

    setCoverImageUrl(publicUrl);
    setUploadingCover(false);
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
        <Label htmlFor="username">Username (public URL)</Label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#777777] whitespace-nowrap">identityos.com/</span>
          <Input
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="janedoe"
          />
        </div>
        <p className="text-xs text-[#777777]">Changing the username will break existing links.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="visibility">Visibility</Label>
        <select
          id="visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value)}
          className="w-full h-10 rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        >
          <option value="public">Public — visible to everyone, eligible for discovery</option>
          <option value="unlisted">Unlisted — accessible by link, not in discovery or search</option>
          <option value="private">Private — only visible to you</option>
        </select>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label>Profile Image</Label>
          <div className="flex items-center gap-4">
            {profileImageUrl ? (
              <img src={profileImageUrl} alt="Profile" className="w-16 h-16 rounded-full object-cover border border-[#EAEAEA]" />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#F0ECFF] flex items-center justify-center text-[#7657F6] font-bold">
                {fullName?.charAt(0) || "?"}
              </div>
            )}
            <label className="cursor-pointer">
              <span className="text-sm font-medium text-[#7657F6] hover:underline">
                {uploadingProfile ? "Uploading..." : "Upload image"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleProfileUpload}
                disabled={uploadingProfile}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Cover Image</Label>
          <div className="flex items-center gap-4">
            {coverImageUrl ? (
              <img src={coverImageUrl} alt="Cover" className="w-24 h-16 rounded-lg object-cover border border-[#EAEAEA]" />
            ) : (
              <div className="w-24 h-16 rounded-lg bg-[#F8F8F6] border border-[#EAEAEA]" />
            )}
            <label className="cursor-pointer">
              <span className="text-sm font-medium text-[#7657F6] hover:underline">
                {uploadingCover ? "Uploading..." : "Upload cover"}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleCoverUpload}
                disabled={uploadingCover}
                className="hidden"
              />
            </label>
          </div>
        </div>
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