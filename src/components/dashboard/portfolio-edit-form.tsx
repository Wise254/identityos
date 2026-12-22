"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProject, deleteProject } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Project = {
  id: string;
  identity_id: string;
  title: string;
  slug: string;
  category: string | null;
  short_description: string | null;
  detailed_description: string | null;
  featured_image_url: string | null;
  is_published: boolean;
  visibility?: string | null;
};

type Identity = { id: string; full_name: string | null };

export function PortfolioEditForm({
  project,
  identities,
}: {
  project: Project;
  identities: Identity[];
}) {
  const [title, setTitle] = useState(project.title);
  const [category, setCategory] = useState(project.category || "");
  const [shortDescription, setShortDescription] = useState(project.short_description || "");
  const [detailedDescription, setDetailedDescription] = useState(project.detailed_description || "");
  const [isPublished, setIsPublished] = useState(project.is_published);
  const [visibility, setVisibility] = useState(project.visibility || "public");
  const [identityId, setIdentityId] = useState(project.identity_id);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const router = useRouter();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const result = await updateProject({
      id: project.id,
      title,
      category: category || null,
      short_description: shortDescription || null,
      detailed_description: detailedDescription || null,
      is_published: isPublished,
      visibility,
      identity_id: identityId,
    });

    if (!result.success) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: "Project saved successfully." });
      router.refresh();
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this project? This cannot be undone.")) return;

    setLoading(true);
    const result = await deleteProject(project.id);

    if (!result.success) {
      setMessage({ type: "error", text: result.error });
      setLoading(false);
    } else {
      router.push("/dashboard/portfolio");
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
          <p className="text-sm text-[#777777]">Show this project on your public profile.</p>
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
          <option value="public">Public — visible to everyone</option>
          <option value="unlisted">Unlisted — accessible by link only</option>
          <option value="private">Private — only visible to you</option>
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="identity">Identity</Label>
        <select
          id="identity"
          value={identityId}
          onChange={(e) => setIdentityId(e.target.value)}
          className="w-full h-10 rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        >
          {identities.map((id) => (
            <option key={id.id} value={id.id}>{id.full_name || "Unnamed"}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title">Project Title</Label>
          <Input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shortDesc">Short Description</Label>
        <Input id="shortDesc" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="detailedDesc">Detailed Description</Label>
        <textarea
          id="detailedDesc"
          rows={5}
          value={detailedDescription}
          onChange={(e) => setDetailedDescription(e.target.value)}
          className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        />
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-[#EAEAEA]">
        <Button type="button" variant="ghost" onClick={handleDelete} disabled={loading} className="text-[#D94B55] hover:text-[#D94B55] hover:bg-red-50">
          Delete project
        </Button>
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