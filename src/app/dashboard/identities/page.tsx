import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedGrid, AnimatedCard } from "@/components/dashboard/animated-grid";

export default async function IdentitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: identities } = await supabase
    .from("identities")
    .select("*")
    .eq("user_id", user?.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-[#171717]">My Identities</h2>
          <p className="text-[#777777] mt-1">Manage your digital presence spaces.</p>
        </div>
        <Link href="/dashboard/identities/new">
          <Button className="bg-[#7657F6] text-white hover:bg-[#6344e5] gap-2">
            <Plus className="w-4 h-4" /> New Identity
          </Button>
        </Link>
      </div>

      {!identities || identities.length === 0 ? (
        <div className="bg-white border border-[#EAEAEA] rounded-2xl p-12 text-center">
          <h3 className="text-lg font-medium text-[#171717]">No identities yet</h3>
          <p className="text-[#777777] mt-1 mb-6 max-w-sm mx-auto">
            You haven&apos;t created any digital identities. Start by creating one.
          </p>
          <Link 
            href="/dashboard/identities/new"
            className="inline-block bg-[#7657F6] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#6344e5] transition-colors"
          >
            Create your first identity
          </Link>
        </div>
      ) : (
        <AnimatedGrid>
            {identities.map((identity) => (
            <AnimatedCard key={identity.id}>
              {/* Changed outer Link to a div to prevent nested links */}
              <div className="block h-full">
                <div className="bg-white border border-[#EAEAEA] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                <div 
                  className="h-24 w-full"
                  style={{ 
                  background: `linear-gradient(to right, ${identity.theme_config?.accentColor || '#7657F6'}20, ${identity.theme_config?.accentColor || '#7657F6'}05)` 
                }} 
              />
                  <div className="p-6 pt-0 relative flex-1 flex flex-col">
                  <div className="w-16 h-16 rounded-full border-4 border-white shadow-sm -mt-8 mb-4 flex items-center justify-center text-2xl font-semibold text-[#7657F6] bg-[#F0ECFF] overflow-hidden">
                      {identity.profile_image_url ? (
                        <img
                          src={identity.profile_image_url}
                          alt={identity.full_name || "Profile"}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        identity.full_name?.charAt(0) || "?"
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-[#171717]">{identity.full_name || "Unnamed"}</h3>
                    <p className="text-sm text-[#777777] mb-4 flex-1">{identity.professional_title || "No title"}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-[#EAEAEA] mt-auto">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${identity.is_published ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {identity.is_published ? "Published" : "Draft"}
                      </span>
                      
                      {/* Replaced the single Edit text with proper action buttons */}
                      <div className="flex items-center gap-3">
                        <Link 
                          href={`/dashboard/identities/${identity.id}`}
                          className="text-sm font-medium text-[#777777] hover:text-[#171717]"
                        >
                          Edit
                        </Link>
                        <Link 
                          href={`/dashboard/studio/${identity.id}`}
                          className="text-sm font-medium text-[#7657F6] hover:text-[#6344e5]"
                        >
                          Studio
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedCard>
          ))}
        </AnimatedGrid>
      )}
    </div>
  );
}