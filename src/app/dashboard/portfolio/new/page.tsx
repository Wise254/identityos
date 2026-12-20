"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud } from "lucide-react";
import { validateImageFile, generateStoragePath } from "@/lib/storage";

export default function NewProjectPage() {
  type Identity = { id: string; full_name: string };
  const [identities, setIdentities] = useState<Identity[]>([]);
  const [selectedIdentity, setSelectedIdentity] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [detailedDescription, setDetailedDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const fetchIdentities = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase
        .from("identities")
        .select("id, full_name")
        .eq("user_id", user?.id);
      if (data && data.length > 0) {
        setIdentities(data);
        setSelectedIdentity(data[0].id);
      }
    };
    fetchIdentities();
  }, [supabase]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    let imageUrl = null;

    // 1. Upload image if selected
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setError(validation.error);
        setLoading(false);
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("You must be logged in.");
        setLoading(false);
        return;
      }

      const filePath = generateStoragePath(selectedIdentity, user.id, file.name);

      const { error: uploadError } = await supabase.storage
        .from("project-images")
        .upload(filePath, file);

      if (uploadError) {
        setError("Error uploading image: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("project-images")
        .getPublicUrl(filePath);

      imageUrl = publicUrl;
    }

    // 2. Insert project
    const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    
    const { error: insertError } = await supabase.from("portfolio_projects").insert({
      identity_id: selectedIdentity,
      title: title,
      slug: slug,
      category: category,
      short_description: shortDescription,
      detailed_description: detailedDescription,
      featured_image_url: imageUrl,
      is_published: true,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
    } else {
      router.push("/dashboard/portfolio");
      router.refresh();
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <div className="flex items-center gap-2 text-sm text-[#777777] mb-4">
          <Link href="/dashboard/portfolio" className="hover:text-[#171717]">Portfolio</Link>
          <span>/</span>
          <span className="text-[#171717]">New</span>
        </div>
        <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">New Project</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-[#EAEAEA] space-y-6 shadow-sm">
        {error && (
          <div className="p-3 text-sm text-[#D94B55] bg-[#D94B55]/10 rounded-lg">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <Label>Add to Identity</Label>
          <select
            className="w-full h-10 rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            value={selectedIdentity}
            onChange={(e) => setSelectedIdentity(e.target.value)}
            required
          >
            {identities.map((id) => (
              <option key={id.id} value={id.id}>{id.full_name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="title">Project Title</Label>
            <Input id="title" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="My Awesome App" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Web Design" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="shortDesc">Short Description</Label>
          <Input id="shortDesc" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="A brief summary for the card" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="detailedDesc">Detailed Description</Label>
          <textarea
            id="detailedDesc"
            rows={4}
            value={detailedDescription}
            onChange={(e) => setDetailedDescription(e.target.value)}
            className="w-full rounded-md border border-[#EAEAEA] bg-[#F8F8F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            placeholder="Explain the project..."
          />
        </div>

        <div className="space-y-2">
          <Label>Featured Image</Label>
          <div className="border-2 border-dashed border-[#EAEAEA] rounded-xl p-6 text-center hover:bg-[#F8F8F6] transition-colors cursor-pointer relative">
            <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
            {preview ? (
              <img src={preview} alt="Preview" className="h-32 mx-auto object-contain" />
            ) : (
              <div className="flex flex-col items-center text-[#777777]">
                <UploadCloud className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">Click or drag image to upload</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#EAEAEA]">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading} className="bg-[#7657F6] text-white hover:bg-[#6344e5]">
            {loading ? "Uploading..." : "Create Project"}
          </Button>
        </div>
      </form>
    </div>
  );
}