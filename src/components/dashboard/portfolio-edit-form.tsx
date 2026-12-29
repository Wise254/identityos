"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProject, deleteProject } from "@/app/actions/portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { validateImageFile, generateStoragePath } from "@/lib/storage";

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
  role?: string | null;
  duration?: string | null;
  client?: string | null;
  problem?: string | null;
  process?: string | null;
  solution?: string | null;
  results?: string | null;
  live_url?: string | null;
  repo_url?: string | null;
  gallery_urls?: string[] | null;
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
  const [role, setRole] = useState(project.role || "");
  const [duration, setDuration] = useState(project.duration || "");
  const [client, setClient] = useState(project.client || "");
  const [problem, setProblem] = useState(project.problem || "");
  const [process, setProcess] = useState(project.process || "");
  const [solution, setSolution] = useState(project.solution || "");
  const [results, setResults] = useState(project.results || "");
  const [liveUrl, setLiveUrl] = useState(project.live_url || "");
  const [repoUrl, setRepoUrl] = useState(project.repo_url || "");
  const [galleryUrls, setGalleryUrls] = useState<string[]>(project.gallery_urls || []);
  const [uploadingGallery, setUploadingGallery] = useState(false);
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
      role: role || null,
      duration: duration || null,
      client: client || null,
      problem: problem || null,
      process: process || null,
      solution: solution || null,
      results: results || null,
      live_url: liveUrl || "",
      repo_url: repoUrl || "",
      gallery_urls: galleryUrls,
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

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingGallery(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setUploadingGallery(false);
      return;
    }

    const newUrls: string[] = [];

    for (const file of Array.from(files)) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setMessage({ type: "error", text: validation.error });
        continue;
      }

      const path = generateStoragePath(project.identity_id, user.id, file.name);
      const { error: uploadError } = await supabase.storage
        .from("project-images")
        .upload(path, file);

      if (uploadError) {
        setMessage({ type: "error", text: "Upload failed: " + uploadError.message });
        continue;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("project-images")
        .getPublicUrl(path);
      newUrls.push(publicUrl);
    }

    setGalleryUrls((prev) => [...prev, ...newUrls]);
    setUploadingGallery(false);
  };

  const removeGalleryImage = (index: number) => {
    setGalleryUrls((prev) => prev.filter((_, i) => i !== index));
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
          rows={4}
          value={detailedDescription}
          onChange={(e) => setDetailedDescription(e.target.value)}
          className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Lead Designer" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration</Label>
          <Input id="duration" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="3 months" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="client">Client</Label>
          <Input id="client" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Acme Inc." />
        </div>
      </div>

      <div className="pt-4 border-t border-[#EAEAEA] space-y-4">
        <h3 className="text-sm font-semibold text-[#171717]">Case Study</h3>

        <div className="space-y-2">
          <Label htmlFor="problem">Problem</Label>
          <textarea
            id="problem"
            rows={3}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            placeholder="What problem was this project solving?"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="process">Process</Label>
          <textarea
            id="process"
            rows={3}
            value={process}
            onChange={(e) => setProcess(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            placeholder="How did you approach it?"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="solution">Solution</Label>
          <textarea
            id="solution"
            rows={3}
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            placeholder="What did you build?"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="results">Results</Label>
          <textarea
            id="results"
            rows={3}
            value={results}
            onChange={(e) => setResults(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            placeholder="What was the outcome?"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="liveUrl">Live URL</Label>
          <Input id="liveUrl" type="url" value={liveUrl} onChange={(e) => setLiveUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div className="space-y-2">
          <Label htmlFor="repoUrl">Repository URL</Label>
          <Input id="repoUrl" type="url" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://github.com/..." />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Gallery ({galleryUrls.length})</Label>
          <label className="cursor-pointer">
            <span className="text-sm font-medium text-[#7657F6] hover:underline">
              {uploadingGallery ? "Uploading..." : "+ Add images"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              onChange={handleGalleryUpload}
              disabled={uploadingGallery}
              className="hidden"
            />
          </label>
        </div>

        {galleryUrls.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">
            {galleryUrls.map((url, idx) => (
              <div key={idx} className="relative group">
                <img
                  src={url}
                  alt={`Gallery ${idx + 1}`}
                  className="w-full aspect-square object-cover rounded-lg border border-[#EAEAEA]"
                />
                <button
                  type="button"
                  onClick={() => removeGalleryImage(idx)}
                  className="absolute top-1 right-1 bg-[#D94B55] text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#777777] italic">
            No gallery images yet. Click &ldquo;+ Add images&rdquo; to upload.
          </p>
        )}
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