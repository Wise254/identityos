import Link from "next/link";
import { MapPin, Search, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; profession?: string; location?: string }>;
}) {
  const params = await searchParams;
  const q = params.q || "";
  const profession = params.profession || "";
  const location = params.location || "";

  const supabase = await createClient();

  // Fetch discoverable, published, public identities
  let query = supabase
    .from("identities")
    .select("id, username, full_name, professional_title, location, bio, skills, profile_image_url, theme_config")
    .eq("discoverable", true)
    .eq("is_published", true)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(60);

    if (q) {
      query = query.or(
        `full_name.ilike.%${q}%,professional_title.ilike.%${q}%,bio.ilike.%${q}%,skills.cs.{${q}}`
      );
    }
  if (profession) {
    query = query.ilike("professional_title", `%${profession}%`);
  }
  if (location) {
    query = query.ilike("location", `%${location}%`);
  }

  const { data: identities } = await query;

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <nav className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">IdentityOS</Link>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="ghost" className="text-sm">Sign in</Button></Link>
            <Link href="/signup"><Button className="bg-[#171717] text-white hover:bg-[#333] text-sm">Get started</Button></Link>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#171717] mb-3">
          Explore identities
        </h1>
        <p className="text-lg text-[#777777] mb-8">
          Discover professionals who have chosen to be listed publicly.
        </p>

        {/* Search form */}
        <form method="GET" className="bg-white rounded-2xl border border-[#EAEAEA] p-4 mb-8 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search by name, title, or bio..."
              className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-[#EAEAEA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6]"
            />
          </div>
          <select
            name="profession"
            defaultValue={profession}
            className="px-3 py-2.5 rounded-lg border border-[#EAEAEA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6] sm:w-48 bg-white"
          >
            <option value="">All professions</option>
            <option value="Developer">Developer</option>
            <option value="Designer">Designer</option>
            <option value="Founder">Founder</option>
            <option value="Freelancer">Freelancer</option>
            <option value="Photographer">Photographer</option>
            <option value="Creator">Creator</option>
            <option value="Consultant">Consultant</option>
            <option value="Student">Student</option>
            <option value="Academic">Academic</option>
            <option value="Executive">Executive</option>
          </select>
          <input
            type="text"
            name="location"
            defaultValue={location}
            placeholder="Location"
            className="px-3 py-2.5 rounded-lg border border-[#EAEAEA] text-sm focus:outline-none focus:ring-2 focus:ring-[#7657F6] sm:w-40"
          />
          <Button type="submit" className="bg-[#7657F6] hover:bg-[#6344e5] text-white">
            Search
          </Button>
        </form>

        {/* Results */}
        {!identities || identities.length === 0 ? (
          <div className="bg-white border border-[#EAEAEA] rounded-2xl p-16 text-center">
          <h3 className="text-lg font-medium text-[#171717]">No identities found</h3>
          <p className="text-[#777777] mt-2 max-w-md mx-auto mb-6">
            {q || profession || location
              ? "Try adjusting your search filters."
              : "No one has opted into the directory yet. Be the first!"}
          </p>
          {!q && !profession && !location && (
            <Link href="/signup">
              <Button className="bg-[#7657F6] hover:bg-[#6344e5] text-white">
                Create your identity
              </Button>
            </Link>
          )}
        </div>
        ) : (
          <>
            <p className="text-sm text-[#777777] mb-4">
              Showing {identities.length} {identities.length === 1 ? "identity" : "identities"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {identities.map((identity) => {
                const accent = identity.theme_config?.accentColor || "#7657F6";
                return (
                  <Link
                    key={identity.id}
                    href={`/${identity.username}`}
                    className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div
                      className="h-20"
                      style={{
                        background: `linear-gradient(135deg, ${accent}22, ${accent}05)`,
                      }}
                    />
                    <div className="p-6 pt-0">
                      <div
                        className="w-16 h-16 rounded-full border-4 border-white bg-[#F0ECFF] shadow-sm -mt-8 mb-4 flex items-center justify-center text-2xl font-bold overflow-hidden"
                        style={{ color: accent }}
                      >
                        {identity.profile_image_url ? (
                          <img
                            src={identity.profile_image_url}
                            alt={identity.full_name || ""}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          identity.full_name?.charAt(0) || "?"
                        )}
                      </div>
                      <h3 className="text-lg font-semibold text-[#171717]">
                        {identity.full_name || "Unnamed"}
                      </h3>
                      <p className="text-sm text-[#777777] mb-3">
                        {identity.professional_title || "Professional"}
                      </p>
                      {identity.bio && (
                        <p className="text-sm text-[#555] line-clamp-2 mb-3">
                          {identity.bio}
                        </p>
                      )}
                      {identity.location && (
                        <p className="text-xs text-[#777777] flex items-center gap-1 mb-2">
                          <MapPin className="w-3 h-3" /> {identity.location}
                        </p>
                      )}
                      {identity.skills && identity.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {identity.skills.slice(0, 3).map((skill: string) => (
                            <span
                              key={skill}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F8F8F6] text-[#777777] border border-[#EAEAEA]"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}